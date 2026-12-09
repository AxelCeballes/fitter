import { useState } from 'react'
import { Building2, Check, ExternalLink, Phone, Save, Wallet } from 'lucide-react'
import { money, plans } from './data.js'

export default function GymSettings({ settings, onSave, onNavigate, notify }) {
  const [draft,setDraft]=useState(settings)
  const update=(key,value)=>setDraft(current=>({...current,[key]:value}))
  const updatePrice=(id,value)=>setDraft(current=>({...current,prices:{...current.prices,[id]:Number(value)}}))
  const submit=e=>{e.preventDefault();onSave(draft);notify('Configuración del gimnasio guardada')}
  return <div className="gym-settings-page"><div className="page-heading"><div><div className="eyebrow">TU ESPACIO</div><h1>Configuración</h1><p>Personalizá la identidad y los aranceles de tu gimnasio.</p></div><button className="secondary-btn" onClick={()=>onNavigate('/alumno')}><ExternalLink size={15}/> Ver portal del alumno</button></div>
    <form onSubmit={submit} className="card gym-settings-card"><div className="gym-settings-section"><div className="gym-settings-icon"><Building2 size={18}/></div><div className="gym-settings-title"><h2>Identidad del gimnasio</h2><p>Estos datos se muestran en recepción y en el portal de tus socios.</p></div></div><div className="gym-settings-fields"><label>Nombre del gimnasio<input required value={draft.name} onChange={e=>update('name',e.target.value)} placeholder="Ej. Fitter Palermo"/></label><label>Teléfono de contacto<input value={draft.phone} onChange={e=>update('phone',e.target.value)} inputMode="tel" placeholder="11 4567-8901"/><small>Para consultas de alumnos y contacto directo.</small></label></div>
      <div className="gym-settings-divider"/><div className="gym-settings-section"><div className="gym-settings-icon"><Wallet size={18}/></div><div className="gym-settings-title"><h2>Aranceles de los planes</h2><p>Los nuevos valores se usan en pagos, caja, check-in y portal.</p></div></div><div className="gym-settings-fields gym-plan-fields">{plans.map(plan=><label key={plan.id}>{plan.name}<div className="price-input"><span>$</span><input type="number" min="0" step="500" value={draft.prices[plan.id]} onChange={e=>updatePrice(plan.id,e.target.value)}/><small>ARS · {money(draft.prices[plan.id])}</small></div></label>)}</div>
      <div className="gym-settings-submit"><span><Check size={14}/> Cambios guardados en este dispositivo</span><button className="primary-btn"><Save size={15}/> Guardar cambios</button></div>
    </form>
  </div>
}
