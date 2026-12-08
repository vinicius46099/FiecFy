import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { usePlayer } from '../context/usePlayer'
import { formatDuration } from '../utils/formatters'
import { ExpandIcon, LoopIcon, MusicIcon, NextIcon, PauseIcon, PlayIcon, PrevIcon, QueueIcon, VolumeIcon } from './Icons'

function Player() {
  const audioRef = useRef(null)
  const { currentTrack, queue, isPlaying, isLooping, setIsPlaying, togglePlay, toggleLoop, playTrack, playNext, playPrevious } = usePlayer()

  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.7)
  const [queueOpen, setQueueOpen] = useState(false)
  const [fullScreenOpen, setFullScreenOpen] = useState(false)

  useEffect(() => {
    if (!fullScreenOpen) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setFullScreenOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [fullScreenOpen])

  // Play / Pause real na tag <audio> (também dispara ao trocar de música)
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentTrack) return

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false)
        toast.error('Não foi possível tocar esta música')
      })
    } else {
      audio.pause()
    }
  }, [isPlaying, currentTrack, setIsPlaying])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  function handleSeek(e) {
    const time = Number(e.target.value)
    audioRef.current.currentTime = time
    setProgress(time)
  }

  function handleLoadedMetadata(e) {
    const total = e.currentTarget.duration
    setDuration(Number.isFinite(total) ? total : 0)
    setProgress(0)
  }

  function handleError() {
    if (!currentTrack) return
    setIsPlaying(false)
    toast.error('Erro ao carregar o áudio da música')
  }

  function handleEnded() {
    if (isLooping && audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => setIsPlaying(false))
      return
    }

    playNext()
  }

  const totalTime = duration || currentTrack?.duration || 0
  const currentQueueIndex = queue.findIndex((track) => track.id === currentTrack?.id)
  const upcomingTracks = queue.slice(currentQueueIndex < 0 ? 0 : currentQueueIndex)

  return (
    <footer className="h-20 bg-zinc-950 flex items-center gap-4 px-4 md:px-6 border-t border-pink-900/50">
      <audio
        ref={audioRef}
        src={currentTrack?.audioUrl ?? undefined}
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onError={handleError}
      />

      {fullScreenOpen && currentTrack && <section className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-zinc-950 text-white" role="dialog" aria-modal="true" aria-label={`Tocando ${currentTrack.title}`}>
        <div className="pointer-events-none absolute inset-0 bg-zinc-950" />
        <header className="relative z-10 flex items-center justify-between px-5 py-4 md:px-10 md:py-6">
          <button type="button" onClick={() => setFullScreenOpen(false)} aria-label="Fechar tela cheia" className="rounded-full p-3 text-zinc-300 transition hover:bg-white/10 hover:text-white">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12" /></svg>
          </button>
          <div className="text-center"><p className="text-[10px] font-bold tracking-[0.25em] text-pink-300">TOCANDO AGORA</p><p className="mt-1 max-w-[50vw] truncate text-xs text-zinc-400">{currentTrack.source ?? 'Sua música'}</p></div>
          <span className="w-12" aria-hidden="true" />
        </header>

        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 pb-10 pt-4 md:px-12">
          <div className="grid w-full items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(20rem,0.85fr)] md:gap-16">
            <div className="mx-auto aspect-square w-full max-w-[min(72vw,27rem)] overflow-hidden rounded-2xl bg-white/5 shadow-[0_30px_100px_rgba(0,0,0,0.55)] ring-1 ring-white/10 md:max-w-none md:rounded-3xl">
              {currentTrack.cover ? <img src={currentTrack.cover} alt={`Capa de ${currentTrack.title}`} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center bg-pink-950"><MusicIcon className="h-24 w-24 text-pink-200/70 md:h-32 md:w-32" /></div>}
            </div>

            <div className="w-full">
              <div className="mb-8">
                <h2 className="text-3xl font-bold leading-tight tracking-tight md:text-5xl">{currentTrack.title}</h2>
                <p className="mt-3 text-lg text-zinc-300 md:text-xl">{currentTrack.artist}</p>
                {currentTrack.album && <p className="mt-1 text-sm text-zinc-500">{currentTrack.album}</p>}
              </div>

              <div className="flex items-center gap-3 text-xs tabular-nums text-zinc-400">
                <span className="w-10 text-right">{formatDuration(progress)}</span>
                <input type="range" min="0" max={totalTime || 0} step="1" value={Math.min(progress, totalTime || 0)} onChange={handleSeek} disabled={!currentTrack.audioUrl} aria-label="Progresso da música" className="h-1 flex-1 cursor-pointer accent-pink-400 disabled:cursor-default disabled:opacity-50" />
                <span className="w-10">{formatDuration(totalTime)}</span>
              </div>

              <div className="mt-8 flex items-center justify-between">
                <button type="button" onClick={toggleLoop} aria-label={isLooping ? 'Desativar repetição' : 'Repetir música'} aria-pressed={isLooping} className={`rounded-full p-3 transition hover:bg-white/10 ${isLooping ? 'text-pink-300' : 'text-zinc-400 hover:text-white'}`}><LoopIcon className="h-5 w-5" /></button>
                <button type="button" onClick={playPrevious} aria-label="Música anterior" className="rounded-full p-3 text-zinc-200 transition hover:scale-110 hover:text-white"><PrevIcon className="h-7 w-7" /></button>
                <button type="button" onClick={togglePlay} disabled={!currentTrack.audioUrl} aria-label={isPlaying ? 'Pausar' : 'Tocar'} className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50">{isPlaying ? <PauseIcon className="h-7 w-7" /> : <PlayIcon className="h-7 w-7" />}</button>
                <button type="button" onClick={playNext} aria-label="Próxima música" className="rounded-full p-3 text-zinc-200 transition hover:scale-110 hover:text-white"><NextIcon className="h-7 w-7" /></button>
                <div className="flex items-center gap-2 text-zinc-400"><VolumeIcon className="h-5 w-5" /><input type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} aria-label="Volume" className="w-16 accent-pink-400 sm:w-24" /></div>
              </div>
            </div>
          </div>
        </div>
      </section>}

      {queueOpen && <section className="fixed bottom-24 right-4 z-40 max-h-[min(70vh,34rem)] w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-pink-500/25 bg-zinc-950 shadow-2xl" aria-label="Fila de reprodução">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><div><h2 className="font-semibold">Fila</h2><p className="text-xs text-zinc-400">{upcomingTracks.length} {upcomingTracks.length === 1 ? 'música' : 'músicas'} a caminho</p></div><button type="button" onClick={() => setQueueOpen(false)} aria-label="Fechar fila" className="rounded-full px-2 py-1 text-zinc-400 hover:bg-white/10 hover:text-white">×</button></div>
        <div className="max-h-[calc(min(70vh,34rem)-4rem)] overflow-y-auto p-2">
          {!upcomingTracks.length ? <p className="px-3 py-8 text-center text-sm text-zinc-400">Toque uma música para ver a fila.</p> : upcomingTracks.map((track, index) => <button type="button" key={`${track.id}-${index}`} onClick={() => { playTrack(track, queue); setQueueOpen(false) }} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/10 ${track.id === currentTrack?.id ? 'bg-pink-500/10' : ''}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-800">{track.cover ? <img src={track.cover} alt="" className="h-full w-full object-cover" /> : <MusicIcon className="h-5 w-5 text-zinc-500" />}</div>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{track.title}</span><span className="block truncate text-xs text-zinc-400">{track.id === currentTrack?.id ? 'Tocando agora' : track.artist}</span></span>
            <span className="text-xs text-zinc-500">{formatDuration(track.duration)}</span>
          </button>)}
        </div>
      </section>}

      {/* Bloco 1 - Música e artista */}
      <div className="w-1/3 flex items-center gap-3 min-w-0">
        <button type="button" onClick={() => currentTrack && setFullScreenOpen(true)} disabled={!currentTrack} aria-label="Abrir música em tela cheia" className="w-12 h-12 shrink-0 rounded bg-zinc-800 overflow-hidden flex items-center justify-center disabled:cursor-default">
          {currentTrack?.cover ? (
            <img src={currentTrack.cover} alt="" className="w-full h-full object-cover" />
          ) : (
            <MusicIcon className="w-5 h-5 text-zinc-500" />
          )}
        </button>

        <button type="button" onClick={() => currentTrack && setFullScreenOpen(true)} disabled={!currentTrack} aria-label="Abrir música em tela cheia" className="min-w-0 text-left disabled:cursor-default">
          <h3 className="font-semibold truncate">{currentTrack?.title ?? 'Nada tocando'}</h3>
          <p className="text-sm text-zinc-400 truncate">{currentTrack?.artist ?? 'Escolha uma música'}</p>
        </button>
      </div>

      {/* Bloco 2 - Controles e barra de progresso */}
      <div className="flex-1 flex flex-col items-center gap-1">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggleLoop}
            disabled={!currentTrack}
            aria-label={isLooping ? 'Desativar loop da música' : 'Ativar loop da música'}
            aria-pressed={isLooping}
            title={isLooping ? 'Loop ativado' : 'Repetir música'}
            className={`disabled:opacity-40 ${isLooping ? 'text-pink-400' : 'text-zinc-300 hover:text-white'}`}
          >
            <LoopIcon />
          </button>
          <button
            type="button"
            onClick={playPrevious}
            disabled={!currentTrack}
            aria-label="Música anterior"
            className="text-zinc-300 hover:text-white disabled:opacity-40"
          >
            <PrevIcon />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            disabled={!currentTrack}
            aria-label={isPlaying ? 'Pausar' : 'Tocar'}
            className="bg-pink-500 text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-pink-400 hover:scale-105 transition-transform disabled:opacity-40"
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>

          <button
            type="button"
            onClick={playNext}
            disabled={!currentTrack}
            aria-label="Próxima música"
            className="text-zinc-300 hover:text-white disabled:opacity-40"
          >
            <NextIcon />
          </button>
          <button type="button" onClick={() => setQueueOpen((open) => !open)} aria-label="Mostrar fila" aria-expanded={queueOpen} title="Fila" className={`relative text-zinc-300 hover:text-white ${queueOpen ? 'text-pink-300' : ''}`}>
            <QueueIcon />
            {queue.length > 0 && <span className="absolute -right-2 -top-2 min-w-4 rounded-full bg-pink-500 px-1 text-[10px] leading-4 text-white">{queue.length}</span>}
          </button>
          <button type="button" onClick={() => setFullScreenOpen(true)} disabled={!currentTrack} aria-label="Abrir player em tela cheia" aria-expanded={fullScreenOpen} title="Tela cheia" className="rounded-full p-1 text-zinc-300 transition hover:text-white disabled:opacity-40"><ExpandIcon /></button>
        </div>

        <div className="hidden sm:flex items-center gap-2 w-full max-w-md text-xs text-zinc-400">
          <span className="w-10 text-right">{formatDuration(progress)}</span>
          <input
            type="range"
            min="0"
            max={totalTime || 0}
            step="1"
            value={Math.min(progress, totalTime || 0)}
            onChange={handleSeek}
            disabled={!currentTrack}
            aria-label="Progresso da música"
            className="flex-1 accent-white"
          />
          <span className="w-10">{formatDuration(totalTime)}</span>
        </div>
      </div>

      {/* Bloco 3 - Volume */}
      <div className="w-1/3 hidden md:flex justify-end items-center gap-3">
        <VolumeIcon className="w-5 h-5 text-zinc-400" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
          className="w-24 accent-white"
        />
      </div>
    </footer>
  )
}

export default Player
