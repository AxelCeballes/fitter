import { useCallback, useEffect, useState } from 'react'
import App from './App.jsx'
import LandingPage from './LandingPage.jsx'
import StudentPortal from './StudentPortal.jsx'

export default function Router() {
  const [path, setPath] = useState(window.location.pathname)
  const navigate = useCallback(to => {
    if (window.location.pathname !== to) window.history.pushState({}, '', to)
    setPath(to)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const sync = () => setPath(window.location.pathname)
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  if (path === '/app' || path.startsWith('/app/')) return <App onNavigate={navigate}/>
  if (path === '/alumno' || path.startsWith('/alumno/')) return <StudentPortal onNavigate={navigate}/>
  return <LandingPage onNavigate={navigate} loginMode={path === '/login'}/>
}
