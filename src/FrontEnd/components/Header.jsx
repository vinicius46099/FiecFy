import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { clearSession } from '../utils/auth'
import ProfileBadge from './ProfileBadge'

const THEME_KEY = 'fiecfy-theme'

function Header() {
  const navigate = useNavigate()
  const [lightMode, setLightMode] = useState(() => localStorage.getItem(THEME_KEY) === 'light')

  useEffect(() => {
    document.documentElement.classList.toggle('theme-light', lightMode)
    localStorage.setItem(THEME_KEY, lightMode ? 'light' : 'dark')
  }, [lightMode])

  function handleLogout() {
    clearSession()
    toast.info('Até logo!')
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-10 bg-black/70 backdrop-blur-sm p-4 flex justify-between items-center border-b border-pink-950/60">
      {/* Controles da esquerda (desktop) */}
      <div className="hidden md:flex gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="bg-zinc-800 px-4 py-2 rounded-full hover:bg-zinc-700"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => navigate(1)}
          className="bg-zinc-800 px-4 py-2 rounded-full hover:bg-zinc-700"
        >
          →
        </button>
      </div>

      {/* Logo (mobile, pois a Sidebar fica escondida) */}
      <Link to="/" className="md:hidden text-xl font-bold text-white">
        AIRPLL
      </Link>

      <Link to="/playlists" className="md:hidden rounded-full border border-pink-500/40 px-3 py-2 text-sm font-semibold text-pink-200 hover:bg-pink-950/50">
        Playlists
      </Link>

      {/* Perfil e sair */}
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => setLightMode((enabled) => !enabled)} aria-label={lightMode ? 'Ativar modo escuro' : 'Ativar modo claro'} title={lightMode ? 'Modo escuro' : 'Modo claro'} aria-pressed={lightMode} className="flex h-10 w-10 items-center justify-center rounded-full border border-pink-500/40 text-pink-300 transition hover:bg-pink-500/10">
          {lightMode ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z" /></svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><circle cx="12" cy="12" r="4" /><path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
          )}
        </button>
        <ProfileBadge />
        <button
          type="button"
          onClick={handleLogout}
          className="bg-pink-600 text-white px-5 py-2 rounded-full font-semibold hover:bg-pink-500 hover:scale-105 transition-transform"
        >
          Sair
        </button>
      </div>
    </header>
  )
}

export default Header
