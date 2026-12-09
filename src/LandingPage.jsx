import { useState } from 'react'
import { Activity, ArrowDown, ArrowRight, BarChart3, BellRing, Check, CheckCircle2, ChevronRight, CircleDollarSign, Dumbbell, Menu, QrCode, ScanLine, ShieldCheck, Smartphone, Sparkles, X, Zap } from 'lucide-react'
import AlastackBadge from './components/AlastackBadge.jsx'
import { plans, money } from './data.js'
import './landing.css'

const waLink = text => `https://wa.me/?text=${encodeURIComponent(text)}`

function FitterLogo() {
  return <div className="landing-logo"><span className="landing-logo-mark"><Activity size={21}/></span><span>fitter<span>.</span><small>by Alastack</small></span></div>
}

export default function LandingPage({ onNavigate, loginMode = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dni, setDni] = useState('40123876')
  const [check, setCheck] = useState(true)

  if (loginMode) return <main className="login-page">
    <div className="login-panel"><FitterLogo/><div className="login-brand"><AlastackBadge/></div>
      <span className="eyebrow">TU GIMNASIO, EN RITMO</span><h1>Ingresá a tu espacio.</h1>
      <p>Accedé a tu panel de gestión y recepción.</p>
      <label className="login-field">Correo electrónico<input type="email" placeholder="vos@tugimnasio.com.ar"/></label>
      <label className="login-field">Contraseña<input type="password" placeholder="Tu contraseña"/></label>
      <button className="landing-cta primary" onClick={() => onNavigate('/app')}>Iniciar sesión</button>
      <button className="login-demo" onClick={() => onNavigate('/app')}>Entrar a la demo sin contraseña <ArrowRight size={15}/></button>
      <button className="login-back" onClick={() => onNavigate('/')}>← Volver a Fitter</button>
      <AlastackBadge className="login-signature"/>
    </div>
  </main>

  return <div className="landing-page">
    <header className="landing-header"><div className="landing-nav-wrap"><button className="landing-nav-brand" onClick={() => onNavigate('/')} aria-label="Fitter inicio"><FitterLogo/></button>
      <button className="landing-menu-toggle" aria-label="Abrir menú" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen?<X size={20}/>:<Menu size={20}/>}</button>
      <nav className={menuOpen?'landing-nav landing-nav-open':'landing-nav'}><a href="#funciones" onClick={()=>setMenuOpen(false)}>Funciones</a><a href="#alumno" onClick={()=>setMenuOpen(false)}>Vista alumno</a><a href="#precios" onClick={()=>setMenuOpen(false)}>Precios</a><a href="#nosotros" onClick={()=>setMenuOpen(false)}>Nosotros</a></nav>
      <div className="landing-nav-actions"><AlastackBadge className="header-alastack"/><button className="landing-login-link" onClick={() => onNavigate('/login')}>Iniciar sesión</button><button className="landing-cta primary small" onClick={() => onNavigate('/app')}>Probar demo gratis <ArrowRight size={15}/></button></div>
    </div></header>

    <main>
      <section className="hero-section"><div className="hero-glow"/><div className="hero-inner"><div className="hero-copy"><div className="hero-kicker"><span className="live-dot"/> GESTIÓN INTELIGENTE PARA GIMNASIOS</div><h1>Tu gimnasio en movimiento. <em>Todo bajo control.</em></h1><p className="hero-lede">Controlá cuotas, asistencias y rutinas sin planillas ni pérdidas de plata.</p><div className="hero-actions"><button className="landing-cta primary" onClick={() => onNavigate('/app')}>Probar demo en vivo <ArrowRight size={16}/></button><a className="landing-cta secondary" href={waLink('Hola Alastack, quiero asesoramiento sobre Fitter para mi gimnasio.')} target="_blank" rel="noreferrer">Pedir asesoramiento por WhatsApp</a></div><div className="hero-proof"><span><Check size={14}/> Sin tarjeta de crédito</span><i/><span><Check size={14}/> Configuración simple</span></div></div>
        <div className="hero-preview-wrap"><div className="preview-orbit orbit-one"/><div className="preview-orbit orbit-two"/><div className="hero-preview"><div className="preview-top"><FitterLogo/><span className="preview-live"><i/> RECEPCIÓN EN VIVO</span></div><div className="preview-title"><div><small>CHECK-IN DE SOCIOS</small><h2>Ingresá tu DNI</h2></div><span className="preview-scan"><ScanLine size={19}/></span></div><form className="preview-dni" onSubmit={e=>{e.preventDefault();setCheck(true)}}><input aria-label="DNI de prueba" inputMode="numeric" value={dni} maxLength={8} onChange={e=>{setDni(e.target.value.replace(/\D/g,'').slice(0,8));setCheck(false)}}/><button aria-label="Validar DNI"><ArrowRight size={17}/></button></form><div className="preview-hint">Probá el check-in con datos demo</div>{check&&<div className="preview-member"><div className="preview-avatar">LF</div><div className="preview-member-info"><b>Lucía Fernández</b><span>Pase 3 veces / semana</span><small><CheckCircle2 size={12}/> 2 días restantes</small></div><span className="preview-allowed">ACCESO OK</span></div>}<div className="preview-bottom"><span><QrCode size={14}/> DNI validado al instante</span><span>FITTER <b>· by Alastack</b></span></div></div><div className="preview-float"><div className="float-icon"><CircleDollarSign size={16}/></div><div><small>Ingresos del mes</small><b>$ 1.284.500</b></div><span>+12,8%</span></div></div>
      </div><a href="#funciones" className="hero-scroll">DESCUBRÍ FITTER <ArrowDown size={13}/></a></section>

      <section className="trust-strip"><div><span className="trust-icon"><ShieldCheck size={17}/></span><span><b>Tu operación, ordenada</b><small>Todo el gimnasio en una vista.</small></span></div><div><span className="trust-icon"><Zap size={17}/></span><span><b>Menos tareas manuales</b><small>Más tiempo para tus socios.</small></span></div><div><span className="trust-icon"><Smartphone size={17}/></span><span><b>Desde cualquier pantalla</b><small>Recepción, oficina o celular.</small></span></div></section>

      <section className="landing-section feature-section" id="funciones"><div className="section-kicker">GESTIÓN, SIN VUELTAS</div><div className="section-title-row"><div><h2>Todo lo que tu gimnasio necesita.</h2><p>Herramientas simples para que cada parte del día funcione mejor.</p></div><button className="landing-text-link" onClick={() => onNavigate('/app')}>Explorar la demo <ArrowRight size={15}/></button></div><div className="feature-grid">
        <Feature icon={ScanLine} number="01" title="Check-in ultra rápido" text="Validá a tus socios por DNI. Conocé su estado de cuota y dejá entrar a quienes están al día."/>
        <Feature icon={CircleDollarSign} number="02" title="Caja diaria clara" text="Registrá cada cobro y consultá efectivo, transferencias y Mercado Pago en un solo lugar."/>
        <Feature icon={BellRing} number="03" title="Alertas de vencimiento" text="Detectá cuotas próximas y enviá recordatorios por WhatsApp con un mensaje listo."/>
        <Feature icon={Dumbbell} number="04" title="Rutinas para alumnos" text="Armá planes por día y acompañá el progreso desde el teléfono de cada alumno."/>
      </div></section>

      <section className="student-section" id="alumno"><div className="student-copy"><div className="section-kicker">UNA EXPERIENCIA QUE MOTIVA</div><h2>Tu alumno tiene su rutina <em>siempre a mano.</em></h2><p>Un portal web cómodo para consultar el estado de la cuota, el código de ingreso y el entrenamiento de la semana.</p><ul><li><CheckCircle2 size={16}/> Estado de cuota actualizado</li><li><CheckCircle2 size={16}/> Rutinas fáciles de seguir</li><li><CheckCircle2 size={16}/> Series interactivas desde el celular</li></ul><button className="landing-cta secondary" onClick={() => onNavigate('/alumno')}>Ver portal del alumno <ArrowRight size={15}/></button></div><div className="student-device"><div className="student-device-top"><FitterLogo/><span>9:41</span></div><div className="student-device-greet"><span>BUEN DÍA, LUCÍA</span><b>Tu entrenamiento<br/>te espera.</b></div><div className="student-device-card"><small>CUOTA AL DÍA <i/></small><b>Pase 3 veces / semana</b><span>Vence en 2 días</span></div><div className="student-device-workout"><div><span>DÍA 1 · TREN SUPERIOR</span><b>Hoy es un buen día.</b></div><Dumbbell size={22}/></div><div className="student-device-qr"><QrCode size={38}/><span>Tu código de ingreso</span><b>4012 · 3876</b></div><div className="device-home"/></div><div className="student-section-orb"/></section>

      <section className="ecosystem-section" id="nosotros"><div className="ecosystem-copy"><div className="section-kicker">RESPALDO ALASTACK</div><h2>Tecnología cercana. <em>Negocios más simples.</em></h2><p>Somos un equipo de software que entiende la operación cotidiana. Te acompañamos antes, durante y después de poner el sistema en marcha.</p><div className="ecosystem-points"><span><ShieldCheck size={17}/> Soporte técnico directo</span><span><Sparkles size={17}/> Actualizaciones continuas</span><span><Activity size={17}/> Soluciones a medida</span></div><AlastackBadge/></div><div className="ecosystem-visual"><div className="eco-grid"/><div className="eco-center"><span className="eco-mark"><i/><i/><i/></span><b>ALASTACK</b><small>SOFTWARE & SISTEMAS</small></div><div className="eco-node eco-node-one"><ScanLine size={17}/><span>Fitter</span></div><div className="eco-node eco-node-two"><BarChart3 size={17}/><span>CaféControl</span></div><div className="eco-node eco-node-three"><Sparkles size={17}/><span>A medida</span></div></div></section>

      <section className="pricing-section" id="precios"><div className="section-kicker">EMPEZÁ A CRECER</div><h2>Un plan para cada etapa.</h2><p>Elegí la forma de ordenar tu gimnasio. Te asesoramos para encontrar la mejor opción.</p><div className="pricing-grid"><PricingCard name="Inicial" subtitle="Para ordenar el día a día" price="Hablemos" features={['Socios y cuotas', 'Check-in por DNI', 'Caja diaria', 'Portal del alumno']} onClick={() => window.open(waLink('Hola Alastack, quiero conocer el Plan Inicial de Fitter.'),'_blank','noopener,noreferrer')}/><PricingCard name="Pro Multi-profe" subtitle="Para equipos en crecimiento" price="A medida" featured features={['Todo lo del Plan Inicial', 'Rutinas por entrenador', 'Seguimiento de alumnos', 'Acompañamiento prioritario']} onClick={() => window.open(waLink('Hola Alastack, quiero conocer el Plan Pro Multi-profe de Fitter.'),'_blank','noopener,noreferrer')}/></div><div className="pricing-note"><CheckCircle2 size={14}/> Sin costos escondidos. Configuración acompañada.</div></section>

      <section className="closing-cta"><div><span className="section-kicker">MENOS PLANILLAS. MÁS ENTRENAMIENTO.</span><h2>Tu próximo check-in puede ser más simple.</h2></div><div><button className="landing-cta primary" onClick={() => onNavigate('/app')}>Probar demo gratis <ArrowRight size={16}/></button><span>No necesitás registrarte para explorar.</span></div></section>
    </main>
    <footer className="landing-footer"><div className="footer-main"><button className="landing-nav-brand" onClick={() => onNavigate('/')}><FitterLogo/></button><p>Gestión inteligente para gimnasios que quieren crecer.</p><AlastackBadge/></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Fitter · Creado por <a href="https://www.alastack.online/" target="_blank" rel="noopener noreferrer">Alastack ↗</a></span><div><a href="#funciones">Funciones</a><a href="#precios">Planes</a><button onClick={() => onNavigate('/login')}>Iniciar sesión</button></div><span className="footer-status"><i/> Hecho para moverse</span></div></footer>
  </div>
}

function Feature({icon:Icon,number,title,text}) { return <article className="feature-card"><div className="feature-card-top"><span className="feature-icon"><Icon size={20}/></span><span>{number}</span></div><h3>{title}</h3><p>{text}</p><ChevronRight size={16} className="feature-arrow"/></article> }
function PricingCard({name,subtitle,price,features,featured,onClick}) { return <article className={`pricing-card ${featured?'pricing-featured':''}`}>{featured&&<span className="pricing-popular">MÁS ELEGIDO</span>}<span className="pricing-plan-label">FITTER {featured?'PRO':'INICIAL'}</span><h3>{name}</h3><p>{subtitle}</p><div className="pricing-price">{price}<small>/ consultá por WhatsApp</small></div><ul>{features.map(feature=><li key={feature}><Check size={15}/>{feature}</li>)}</ul><button className={`landing-cta ${featured?'primary':'secondary'}`} onClick={onClick}>Consultar por WhatsApp <ArrowRight size={15}/></button></article> }
