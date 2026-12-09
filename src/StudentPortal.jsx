import { useMemo, useState } from 'react'
import { Activity, ArrowLeft, Check, CheckCircle2, Clock3, Dumbbell, LogIn, QrCode as QrCodeIcon, Search, ShieldCheck, X } from 'lucide-react'
import AlastackBadge from './components/AlastackBadge.jsx'
import { initialMembers, daysLeft, memberStatus, money, plans, routineDays } from './data.js'
import { readStored } from './storage.js'
import './student.css'

function qrMatrix(value) {
  const bits=[]
  const push=(number,length)=>{for(let i=length-1;i>=0;i--)bits.push((number>>>i)&1)}
  const bytes=Array.from(new TextEncoder().encode(value))
  push(4,4);push(bytes.length,8);bytes.forEach(byte=>push(byte,8));push(0,Math.min(4,152-bits.length));while(bits.length%8)bits.push(0)
  const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((n,b)=>(n<<1)|b,0))
  for(let pad=0;data.length<19;pad++)data.push(pad%2?0x11:0xec)
  const exp=[],log=[];let v=1;for(let i=0;i<255;i++){exp[i]=v;log[v]=i;v<<=1;if(v&0x100)v^=0x11d}for(let i=255;i<512;i++)exp[i]=exp[i-255]
  const mul=(a,b)=>!a||!b?0:exp[log[a]+log[b]]
  let gen=[1];for(let i=0;i<7;i++){const next=Array(gen.length+1).fill(0);gen.forEach((coef,j)=>{next[j]^=coef;next[j+1]^=mul(coef,exp[i])});gen=next}
  const rem=[...data,...Array(7).fill(0)];for(let i=0;i<data.length;i++){const lead=rem[i];if(lead)gen.forEach((coef,j)=>rem[i+j]^=mul(coef,lead))}
  const codewords=[...data,...rem.slice(data.length)];const stream=codewords.flatMap(word=>Array.from({length:8},(_,i)=>(word>>(7-i))&1))
  const size=21,matrix=Array.from({length:size},()=>Array(size).fill(false)),reserved=Array.from({length:size},()=>Array(size).fill(false))
  const set=(x,y,dark,lock=true)=>{if(x>=0&&y>=0&&x<size&&y<size){matrix[y][x]=dark;reserved[y][x]=lock}}
  const finder=(left,top)=>{for(let y=-1;y<=7;y++)for(let x=-1;x<=7;x++){const xx=left+x,yy=top+y;const inside=x>=0&&x<=6&&y>=0&&y<=6;const edge=x===0||x===6||y===0||y===6;const core=x>=2&&x<=4&&y>=2&&y<=4;set(xx,yy,inside&&(edge||core))}}
  finder(0,0);finder(14,0);finder(0,14)
  for(let i=8;i<size-8;i++){set(i,6,i%2===0);set(6,i,i%2===0)}
  for(let i=0;i<9;i++){set(8,i,false);set(i,8,false)}for(let i=0;i<8;i++){set(size-1-i,8,false);set(8,size-1-i,false)}set(8,13,true)
  const formatData=(1<<3)|0;let remFmt=formatData<<10;for(let i=14;i>=10;i--)if((remFmt>>>i)&1)remFmt^=0x537<<(i-10);const format=((formatData<<10)|remFmt)^0x5412
  const fb=i=>(format>>>i)&1
  for(let i=0;i<=5;i++)set(8,i,!!fb(i));set(8,7,!!fb(6));set(8,8,!!fb(7));set(7,8,!!fb(8));for(let i=9;i<15;i++)set(14-i,8,!!fb(i))
  for(let i=0;i<8;i++)set(size-1-i,8,!!fb(i));for(let i=8;i<15;i++)set(8,size-15+i,!!fb(i))
  let bit=0,up=true;for(let right=size-1;right>=1;right-=2){if(right===6)right--;for(let vert=0;vert<size;vert++){const y=up?size-1-vert:vert;for(let j=0;j<2;j++){const x=right-j;if(!reserved[y][x]){const b=stream[bit++]??0;set(x,y,Boolean(b^((x+y)%2===0)),false)}}}up=!up}
  return matrix
}

function QrCode({value}) {
  const matrix=useMemo(()=>qrMatrix(`FIT:${value}`),[value]);
  return <svg className="student-qr" viewBox="0 0 25 25" role="img" aria-label={`Código QR de acceso de ${value}`} shapeRendering="crispEdges"><rect width="25" height="25" fill="#f4f4f0" rx="1"/><path d={matrix.flatMap((row,y)=>row.map((dark,x)=>dark?`M${x+2} ${y+2}h1v1h-1z`:'' )).join('')} fill="#101012"/></svg>
}

export default function StudentPortal({ onNavigate }) {
  const members=readStored('members',initialMembers)
  const settings=readStored('settings',{name:'Fitter Palermo',phone:'',prices:{libre:35000,'3x':28000,clase:5000}})
  const [dni,setDni]=useState('');const [member,setMember]=useState(null);const [error,setError]=useState(false);const [dayIndex,setDayIndex]=useState(0);const [checked,setChecked]=useState({})
  const phone=(settings.phone||'').replace(/\D/g,'').replace(/^0/,'').replace(/^15/,'');const waPhone=phone.startsWith('54')?phone:(phone?'549'+phone:'');const currentStatus=member&&memberStatus(member);const plan=member&&plans.find(item=>item.id===member.planId);const day=routineDays[dayIndex]
  const submit=e=>{e.preventDefault();const match=members.find(item=>item.dni===dni.trim());setMember(match||null);setError(!match)}
  const toggle=(key)=>setChecked(old=>({...old,[key]:!old[key]}))

  return <main className="student-portal"><header className="student-header"><button className="student-logo-button" onClick={()=>onNavigate('/')} aria-label="Ir al inicio"><span className="student-logo-icon"><Activity size={18}/></span><span>fitter<span>.</span><small>PORTAL DEL ALUMNO</small></span></button><button className="student-back" onClick={()=>onNavigate('/')}><ArrowLeft size={15}/> Inicio</button></header>
    {!member?<section className="student-lookup"><div className="student-lookup-glow"/><div className="student-lookup-icon"><Search size={21}/></div><span className="eyebrow">{settings.name||'FITTER'}</span><h1>Tu gimnasio,<br/><em>siempre con vos.</em></h1><p>Ingresá tu DNI para consultar tu cuota, tu código de acceso y la rutina de la semana.</p><form className="student-dni-form" onSubmit={submit}><label htmlFor="student-dni">DNI del socio</label><div><input id="student-dni" value={dni} inputMode="numeric" maxLength={8} placeholder="Ej. 40123876" onChange={e=>{setDni(e.target.value.replace(/\D/g,'').slice(0,8));setError(false)}}/><button aria-label="Consultar"><ArrowLeft className="student-enter-arrow" size={18}/></button></div>{error&&<small className="student-error"><X size={13}/> No encontramos ese DNI. Revisalo e intentá otra vez.</small>}</form><div className="student-demo-tip"><ShieldCheck size={14}/> Usamos tu DNI solo para encontrar tu ficha.</div><button className="student-demo-dni" onClick={()=>setDni('40123876')}>Probar con DNI demo <span>40123876</span></button></section>:<section className="student-dashboard"><div className="student-welcome"><div><span className="eyebrow">{settings.name||'FITTER'}</span><h1>¡Hola, {member.firstName}! <span>👋</span></h1><p>Qué bueno tenerte de vuelta. Este es tu espacio.</p></div><div className={`student-status ${currentStatus}`}><i/>{currentStatus==='expired'?'Cuota vencida':currentStatus==='soon'?'Por vencer':'Al día'}</div></div>
      <div className="student-top-grid"><article className={`student-membership ${currentStatus}`}><div className="student-card-head"><span>ESTADO DE TU CUOTA</span><span className="student-card-check"><Check size={14}/></span></div><h2>{plan?.name||'Plan de entrenamiento'}</h2><div className="student-membership-bottom"><div><small>VENCIMIENTO</small><b>{new Date(`${member.expiry}T00:00:00`).toLocaleDateString('es-AR',{day:'2-digit',month:'long',year:'numeric'})}</b></div><div><small>ARANCEL</small><b>{money(settings.prices?.[member.planId]??plan?.price??0)}</b></div><span className="student-days">{daysLeft(member.expiry)<0?`${Math.abs(daysLeft(member.expiry))} días de atraso`:`${daysLeft(member.expiry)} días restantes`}</span></div></article>
        <article className="student-code-card"><div className="student-code-title"><div><span className="eyebrow">ACCESO AL GIMNASIO</span><h2>Tu código QR</h2></div><span className="student-code-icon"><QrCodeIcon size={18}/></span></div><div className="student-qr-holder"><QrCode value={member.dni}/></div><p>Mostralo en recepción para ingresar.</p><small>DNI {member.dni}</small></article></div>
      <article className="student-routine-card"><div className="student-routine-head"><div><span className="eyebrow">PLAN DE ENTRENAMIENTO</span><h2>Tu semana de entrenamiento</h2></div><span className="student-routine-meta"><Dumbbell size={15}/> {routineDays.length} sesiones</span></div><div className="student-day-tabs">{routineDays.map((item,index)=><button key={item.id} className={index===dayIndex?'active':''} onClick={()=>setDayIndex(index)}><b>{item.name}</b><small>{item.focus}</small></button>)}</div><div className="student-day-title"><div><span>{day.name.toUpperCase()} · {day.focus.toUpperCase()}</span><h3>A tu ritmo, con intención.</h3></div><span><Clock3 size={14}/> Aprox. 55 min</span></div><div className="student-exercise-list">{day.exercises.map((exercise,index)=><div className="student-exercise" key={exercise.name}><div className="student-exercise-number">{String(index+1).padStart(2,'0')}</div><div><b>{exercise.name}</b><small>{exercise.note||'Controlá la técnica en cada repetición.'}</small></div><span>{exercise.sets} × {exercise.reps}</span><div className="student-set-checks">{Array.from({length:exercise.sets},(_,setIndex)=>{const key=`${day.id}-${index}-${setIndex}`;return <button key={key} className={checked[key]?'done':''} onClick={()=>toggle(key)} aria-label={`Serie ${setIndex+1} ${checked[key]?'completada':'pendiente'}`}>{checked[key]?<Check size={13}/>:setIndex+1}</button>})}</div></div>)}</div><div className="student-routine-foot"><span><Activity size={14}/> Tocá cada serie cuando la completes</span><button onClick={()=>setMember(null)}>Cambiar socio</button></div></article>
    </section>}
    <footer className="student-footer"><AlastackBadge className="student-alastack-sign" signature/><span>Tu progreso empieza con un paso.</span>{waPhone&&<a className="student-help-link" href={"https://wa.me/"+waPhone} target="_blank" rel="noreferrer">WhatsApp · {settings.name||'tu gimnasio'} ↗</a>}</footer>
  </main>
}
