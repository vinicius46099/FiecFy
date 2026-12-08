const PAGE_SIZE = 15

function normalizeTrack(raw) {
  const rawId = String(raw.id ?? raw.trackId ?? '')
  const rawAlbum = raw.album

  return {
    id: rawId.startsWith('deezer-') ? rawId : `deezer-${rawId}`,
    title: raw.title ?? raw.trackName ?? 'Sem título',
    artist: raw.artist?.name ?? raw.artist ?? raw.artistName ?? 'Artista desconhecido',
    cover: raw.cover ?? raw.album?.cover_medium ?? raw.album?.cover ?? raw.cover_url ?? null,
    audioUrl: raw.audioUrl ?? raw.preview ?? null,
    duration: Number(raw.duration ?? 0),
    date: raw.date ?? null,
    album: typeof rawAlbum === 'string' ? rawAlbum : rawAlbum?.title ?? '',
    source: 'Deezer',
    link: raw.link ?? null,
    genre: raw.genre ?? null,
  }
}

function requestDeezer(term, offset, featured) {
  return new Promise((resolve, reject) => {
    const callbackName = `deezerSearch_${Date.now()}_${Math.random().toString(36).slice(2)}`
    const script = document.createElement('script')
    let finished = false
    const timeout = window.setTimeout(() => finish(new Error('A API da Deezer demorou para responder. Tente novamente mais tarde.')), 12000)

    function finish(error, payload) {
      if (finished) return
      finished = true
      window.clearTimeout(timeout)
      delete window[callbackName]
      script.remove()

      if (error) {
        reject(error)
        return
      }
      if (payload?.error) {
        reject(new Error(payload.error.message ?? 'A Deezer recusou a consulta.'))
        return
      }

      const allTracks = (payload?.data ?? []).map(normalizeTrack).filter((track) => track.link)
      resolve({
        tracks: allTracks.slice(0, PAGE_SIZE),
        hasMore: allTracks.length > PAGE_SIZE || Number(payload?.total ?? 0) > offset + PAGE_SIZE,
      })
    }

    window[callbackName] = (payload) => finish(null, payload)
    script.onerror = () => finish(new Error('Não foi possível acessar api.deezer.com. Confira a conexão ou tente novamente mais tarde.'))

    const params = new URLSearchParams({
      limit: String(PAGE_SIZE + 1),
      index: String(offset),
      output: 'jsonp',
      callback: callbackName,
    })
    if (!featured) params.set('q', term)
    const endpoint = featured ? 'chart/0/tracks' : 'search/track'
    script.src = `https://api.deezer.com/${endpoint}?${params.toString()}`
    document.head.appendChild(script)
  })
}

export function searchDeezerTracks(query, offset = 0) {
  const term = query.trim()
  return term ? requestDeezer(term, offset, false) : Promise.resolve({ tracks: [], hasMore: false })
}

export function getFeaturedDeezerTracks(offset = 0) {
  return requestDeezer('featured', offset, true)
}
