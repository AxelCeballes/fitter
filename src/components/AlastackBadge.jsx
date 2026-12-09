import { useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'

export default function AlastackBadge({ className = '', label = 'ALASTACK // Software & Sistemas', signature = false }) {
  const [open, setOpen] = useState(false)

  return <>
    <button className={`alastack-badge ${signature ? 'alastack-signature' : ''} ${className}`} onClick={() => setOpen(true)} aria-label="Conocer el Ecosistema Alastack">
      <span className="alastack-mark" aria-hidden="true"><i/><i/><i/></span>
      <span>{signature ? <>Fitter <b>· Tecnología by Alastack</b></> : label}</span>
      {!signature && <ArrowUpRight size={12}/>}
    </button>
    {open && <div className="alastack-overlay" role="presentation" onMouseDown={e => e.target === e.currentTarget && setOpen(false)}>
      <section className="alastack-popover" role="dialog" aria-modal="true" aria-labelledby="alastack-title">
        <button className="alastack-close" onClick={() => setOpen(false)} aria-label="Cerrar"><X size={16}/></button>
        <span className="eyebrow">ALASTACK ECOSYSTEM</span>
        <h2 id="alastack-title">Software que acompaña tu negocio.</h2>
        <p>Diseñamos sistemas prácticos para que cada operación funcione mejor.</p>
        <div className="ecosystem-list">
          <div><b>Fitter</b><span>Gestión integral para gimnasios.</span></div>
          <div><b>CaféControl</b><span>Gestión para cafeterías y gastronomía.</span></div>
          <div><b>Software a medida</b><span>Herramientas digitales para comercios.</span></div>
        </div>
        <a className="primary-btn alastack-website-link" href="https://www.alastack.online/" target="_blank" rel="noopener noreferrer">Visitar alastack.online <ArrowUpRight size={14}/></a>
        <button className="primary-btn" onClick={() => setOpen(false)}>Entendido</button>
      </section>
    </div>}
  </>
}
