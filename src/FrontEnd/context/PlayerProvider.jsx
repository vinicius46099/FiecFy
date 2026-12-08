import { useState } from 'react'
import { PlayerContext } from './PlayerContext'

export function PlayerProvider({ children }) {
  const [currentTrack, setCurrentTrack] = useState(null)
  const [queue, setQueue] = useState([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLooping, setIsLooping] = useState(false)
  function playTrack(track, list) {
    if (list) setQueue(list)

    // Clicou na música que já está selecionada: alterna play/pause
    if (currentTrack?.id === track.id) {
      setIsPlaying((playing) => !playing)
      return
    }

    setCurrentTrack(track)
    setIsPlaying(true)
  }

  function togglePlay() {
    if (currentTrack) setIsPlaying((playing) => !playing)
  }

  function goTo(step) {
    if (queue.length < 2) {
      setIsPlaying(false)
      return
    }
    const index = queue.findIndex((item) => item.id === currentTrack?.id)
    const nextIndex = (index + step + queue.length) % queue.length
    setCurrentTrack(queue[nextIndex])
    setIsPlaying(true)
  }

  const value = {
    currentTrack,
    queue,
    isPlaying,
    isLooping,
    toggleLoop: () => setIsLooping((looping) => !looping),
    setIsPlaying,
    playTrack,
    togglePlay,
    playNext: () => goTo(1),
    playPrevious: () => goTo(-1),
  }

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}
