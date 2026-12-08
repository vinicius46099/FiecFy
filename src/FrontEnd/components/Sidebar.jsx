import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, useSearchParams } from 'react-router-dom'
import api from '../services/api'

function Sidebar() {
  const [playlists, setPlaylists] = useState([])
  const [folderOpen, setFolderOpen] = useState(true)
  const [searchParams] = useSearchParams()

  const loadPlaylists = useCallback(async () => {
    try {
      const { data } = await api.get('/playlists')
      setPlaylists(Array.isArray(data) ? data : data.data ?? [])
    } catch {
      setPlaylists([])
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(loadPlaylists)
    window.addEventListener('playlists-updated', loadPlaylists)
    return () => window.removeEventListener('playlists-updated', loadPlaylists)
  }, [loadPlaylists])

  const selectedPlaylist = searchParams.get('playlist')

  return (
    <aside className="hidden w-72 shrink-0 flex-col border-r border-pink-900/40 bg-zinc-950 p-6 md:flex">
      <h1 className="mb-8 text-2xl font-bold text-pink-300">AIRPLL</h1>
      <nav className="flex flex-col gap-3" aria-label="Navegação principal">
        <NavLink to="/" end className={({ isActive }) => `transition-colors ${isActive ? 'font-semibold text-pink-300' : 'text-zinc-400 hover:text-pink-200'}`}>
          Início
        </NavLink>
        <div className="flex items-center gap-1">
          <NavLink to="/playlists" className={({ isActive }) => `min-w-0 flex-1 transition-colors ${isActive ? 'font-semibold text-pink-300' : 'text-zinc-300 hover:text-pink-200'}`}>
            Minhas playlists
          </NavLink>
          <button type="button" onClick={() => setFolderOpen((open) => !open)} aria-expanded={folderOpen} aria-controls="sidebar-playlists" aria-label={folderOpen ? 'Fechar pasta de playlists' : 'Abrir pasta de playlists'} className="rounded p-1 text-zinc-400 transition-colors duration-700 hover:bg-white/10 hover:text-white">
            <span aria-hidden="true">{folderOpen ? '▾' : '▸'}</span>
          </button>
        </div>

        <div id="sidebar-playlists" aria-label="Playlists dentro da sua pasta" aria-hidden={!folderOpen} inert={!folderOpen} className={`ml-3 overflow-hidden border-l border-pink-500/25 pl-3 transition-[max-height,opacity,transform] duration-700 ease-in-out ${folderOpen ? 'max-h-[70vh] translate-y-0 opacity-100' : 'pointer-events-none max-h-0 -translate-y-2 opacity-0'}`}>
          <Link to="/playlists?playlist=liked" className={`flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors ${selectedPlaylist === 'liked' ? 'bg-pink-500/10 text-pink-300' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}`}>
            <span className="text-pink-400" aria-hidden="true">♥</span> Músicas curtidas
          </Link>
          {playlists.map((playlist) => <Link key={playlist.id} to={`/playlists?playlist=${playlist.id}`} title={playlist.title} className={`mt-1 flex items-center gap-2 truncate rounded-md px-2 py-2 text-sm transition-colors ${String(selectedPlaylist) === String(playlist.id) ? 'bg-pink-500/10 text-pink-300' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}`}>
            <span className="text-zinc-500" aria-hidden="true">♫</span><span className="truncate">{playlist.title}</span>
          </Link>)}
          <Link to="/playlists" className="mt-2 block px-2 py-1 text-xs text-pink-300 hover:text-pink-200">+ Criar playlist</Link>
        </div>
      </nav>
    </aside>
  )
}

export default Sidebar
