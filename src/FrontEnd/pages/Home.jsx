import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import EmptyState from '../components/EmptyState'
import GreenButton from '../components/GreenButton'
import SkeletonCard from '../components/SkeletonCard'
import TrackCard from '../components/TrackCard'
import { getFeaturedDeezerTracks, searchDeezerTracks } from '../services/deezerService'
import { getUser } from '../utils/auth'
import api from '../services/api'

const PAGE_SIZE = 15

function Home() {
  const [user] = useState(() => getUser())
  const [tracks, setTracks] = useState([])
  const [query, setQuery] = useState('')
  const [searchedQuery, setSearchedQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [playlists, setPlaylists] = useState([])
  const [likedTracks, setLikedTracks] = useState([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const latestRequest = useRef(0)

  useEffect(() => {
    api.get('/playlists').then(({ data }) => setPlaylists(data.data ?? data ?? [])).catch(() => {})
    api.get('/liked-tracks').then(({ data }) => setLikedTracks(data.data ?? [])).catch(() => {})
  }, [])

  const loadPage = useCallback(async (targetPage, term) => {
    const requestId = ++latestRequest.current
    setLoading(true)
    setError(false)
    try {
      const offset = (targetPage - 1) * PAGE_SIZE
      const result = term ? await searchDeezerTracks(term, offset) : await getFeaturedDeezerTracks(offset)
      if (requestId !== latestRequest.current) return
      setTracks(result.tracks)
      setHasMore(result.hasMore)
      setPage(targetPage)
      if (term && targetPage === 1 && result.tracks.length === 0) toast.info('Nenhuma música encontrada')
    } catch (requestError) {
      if (requestId !== latestRequest.current) return
      const message = requestError?.message ?? 'Não foi possível consultar a Deezer agora.'
      setError(message)
      toast.error(message)
    } finally {
      if (requestId === latestRequest.current) setLoading(false)
    }
  }, [])

  const loadPopularTracks = useCallback(() => {
    setSearchedQuery('')
    setQuery('')
    void loadPage(1, '')
  }, [loadPage])

  function handleSearch(event) {
    event?.preventDefault()
    const term = query.trim()
    if (!term) {
      toast.info('Digite o nome de uma música ou artista')
      return
    }
    setSearchedQuery(term)
    setPage(1)
    void loadPage(1, term)
  }

  function changePage(nextPage) {
    if (nextPage < 1 || (nextPage > page && !hasMore) || loading) return
    void loadPage(nextPage, searchedQuery)
  }

  async function toggleLike(track) {
    const isLiked = likedTracks.some((item) => item.id === track.id)
    try {
      const { data } = isLiked
        ? await api.delete(`/liked-tracks/${encodeURIComponent(track.id)}`)
        : await api.post('/liked-tracks', { track })
      setLikedTracks(data.data ?? [])
      toast.success(isLiked ? 'Removida das músicas curtidas' : 'Adicionada às músicas curtidas')
    } catch {
      toast.error('Não foi possível atualizar suas músicas curtidas')
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => loadPage(1, ''))
  }, [loadPage])

  const gridClasses = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'

  return (
    <>
      <div className="mb-6">
        <h2 className="text-3xl font-bold">Desfrute do que seus ouvidos precisam</h2>
        <p className="mb-1 text-sm text-zinc-400">Olá, {user?.name ?? user?.nome ?? user?.email?.split('@')[0] ?? 'ouvinte'}!</p>
      </div>

      <form onSubmit={handleSearch} className="mb-8 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar música ou artista..."
          aria-label="Buscar música ou artista na Deezer"
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-green-500"
        />
        <GreenButton type="submit" disabled={loading}>Buscar</GreenButton>
        {searchedQuery && <button type="button" onClick={loadPopularTracks} className="rounded-lg bg-zinc-800 px-4 py-3 hover:bg-zinc-700">Limpar busca</button>}
      </form>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-bold">{searchedQuery ? `Resultados para "${searchedQuery}"` : 'Sugestões musicais na Deezer'}</h3>
      </div>

      {loading && <div className={gridClasses}>{Array.from({ length: 10 }).map((_, index) => <SkeletonCard key={index} />)}</div>}

      {!loading && error && <EmptyState title="Ops, algo deu errado" description={typeof error === 'string' ? error : 'Não foi possível carregar as músicas.'}>
        <GreenButton onClick={() => loadPage(page, searchedQuery)}>Tentar novamente</GreenButton>
      </EmptyState>}

      {!loading && !error && tracks.length === 0 && <EmptyState
        title={searchedQuery ? 'Nenhuma música encontrada' : 'Nenhuma música por aqui'}
        description={searchedQuery ? 'Tente buscar por outro nome.' : 'Não há músicas populares disponíveis agora.'}
      />}

      {!loading && !error && tracks.length > 0 && <div className={gridClasses}>
        {tracks.map((track) => <TrackCard key={track.id} track={track} queue={tracks} playlists={playlists} liked={likedTracks.some((item) => item.id === track.id)} onToggleLike={toggleLike} />)}
      </div>}

      {!loading && !error && (tracks.length > 0 || page > 1) && <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Paginação das músicas">
        <button type="button" onClick={() => changePage(page - 1)} disabled={page === 1} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40">← Anterior</button>
        <span className="text-sm text-zinc-400">Página {page}</span>
        <button type="button" onClick={() => changePage(page + 1)} disabled={!hasMore} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40">Próxima →</button>
      </nav>}
    </>
  )
}

export default Home
