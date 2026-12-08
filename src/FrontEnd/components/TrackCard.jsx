import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import api from '../services/api'
import { usePlayer } from '../context/usePlayer'
import { formatDate, formatDuration } from '../utils/formatters'
import { HeartIcon, MoreIcon, MusicIcon, PauseIcon, PlayIcon, PlusIcon } from './Icons'

function TrackCard({ track, queue, playlists = [], liked = false, onToggleLike, onRemove, removeLabel = 'Remover da playlist' }) {
  const [adding, setAdding] = useState(false)
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false)
  const [showActions, setShowActions] = useState(false)
  const { currentTrack, isPlaying, playTrack } = usePlayer()
  const isCurrent = currentTrack?.id === track.id
  const showPause = isCurrent && isPlaying
  const isExternalTrack = track.source === 'Deezer' && track.link

  async function addToPlaylist(playlistId) {
    setAdding(true)
    try {
      await api.post(`/playlists/${playlistId}/external-tracks`, { track })
      toast.success('Música adicionada à biblioteca!')
      setShowPlaylistMenu(false)
    } catch {
      toast.error('Não foi possível adicionar a música')
    } finally {
      setAdding(false)
    }
  }

  const playButton = (
    <button
      type="button"
      onClick={() => playTrack(track, queue)}
      disabled={!track.audioUrl}
      aria-label={track.audioUrl ? `${showPause ? 'Pausar' : 'Tocar'} ${track.title}` : `Prévia indisponível para ${track.title}`}
      className="group w-full rounded-lg bg-zinc-800/40 p-4 text-left transition-colors hover:bg-zinc-800 disabled:cursor-default"
    >
      <div className="relative mb-4 flex aspect-square items-center justify-center overflow-hidden rounded-md bg-zinc-700">
        {track.cover ? <img src={track.cover} alt={`Capa de ${track.title}`} className="h-full w-full object-cover" /> : <MusicIcon className="h-12 w-12 text-zinc-500" />}
        {track.audioUrl && <span className={`absolute bottom-2 right-2 flex h-12 w-12 items-center justify-center rounded-full bg-white text-black shadow-lg transition-all ${showPause ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100'}`}>
          {showPause ? <PauseIcon className="h-6 w-6" /> : <PlayIcon className="h-6 w-6" />}
        </span>}
      </div>
      <h3 className={`truncate font-semibold ${isCurrent ? 'text-white' : ''}`}>{track.title}</h3>
      <p className="truncate text-sm text-zinc-400">{track.artist}</p>
      <div className="mt-2 flex justify-between text-xs text-zinc-500"><span>{formatDuration(track.duration)}</span><span>{formatDate(track.date)}</span></div>
      {!track.audioUrl && isExternalTrack && <p className="mt-2 text-xs text-zinc-400">Prévia indisponível</p>}
    </button>
  )

  if (!isExternalTrack) return playButton

  return (
    <div className="rounded-lg bg-zinc-800/40 p-4 transition-colors hover:bg-zinc-800">
      {playButton}
      <div className="mt-2 flex items-center gap-2">
        <button type="button" onClick={() => onToggleLike?.(track)} aria-label={liked ? `Remover ${track.title} das músicas curtidas` : `Curtir ${track.title}`} aria-pressed={liked} title={liked ? 'Curtida' : 'Curtir'} className={`flex h-10 w-10 items-center justify-center rounded-full border transition hover:scale-105 ${liked ? 'border-pink-500/50 bg-pink-500/15 text-pink-400' : 'border-white/10 text-pink-300 hover:bg-pink-500/10'}`}>
          <HeartIcon filled={liked} />
        </button>
        <div className="relative">
          <button type="button" onClick={() => setShowPlaylistMenu((visible) => !visible)} aria-label={`Adicionar ${track.title} a uma biblioteca`} aria-expanded={showPlaylistMenu} title="Adicionar à biblioteca" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white transition hover:border-pink-400/50 hover:bg-pink-500/15 hover:text-pink-200">
            <PlusIcon />
          </button>
          {showPlaylistMenu && <div className="absolute bottom-12 left-0 z-20 w-52 rounded-xl border border-white/10 bg-zinc-950 p-2 shadow-xl">
            <p className="px-2 py-1 text-xs font-semibold text-zinc-400">Adicionar à biblioteca</p>
            {playlists.length ? playlists.map((playlist) => <button type="button" key={playlist.id} disabled={adding} onClick={() => addToPlaylist(playlist.id)} className="block w-full truncate rounded-lg px-2 py-2 text-left text-sm hover:bg-white/10 disabled:opacity-50">{adding ? 'Adicionando…' : playlist.title}</button>) : <Link to="/playlists" onClick={() => setShowPlaylistMenu(false)} className="block rounded-lg px-2 py-2 text-sm text-pink-300 hover:bg-white/10">Criar uma biblioteca</Link>}
          </div>}
        </div>
        {onRemove && <div className="relative ml-auto">
          <button type="button" onClick={() => setShowActions((visible) => !visible)} aria-label={`Mais opções para ${track.title}`} aria-expanded={showActions} title="Mais opções" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white">
            <MoreIcon />
          </button>
          {showActions && <div className="absolute bottom-12 right-0 z-20 w-48 rounded-xl border border-white/10 bg-zinc-950 p-1 shadow-xl">
            <button type="button" onClick={() => { setShowActions(false); onRemove(track.id) }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-pink-300 hover:bg-white/10">{removeLabel}</button>
          </div>}
        </div>}
      </div>
      <a href={track.link} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-pink-300 hover:text-pink-200">Abrir na {track.source}</a>
      <p className="mt-1 text-xs text-zinc-400">Prévia fornecida pela {track.source}</p>
    </div>
  )
}

export default TrackCard
