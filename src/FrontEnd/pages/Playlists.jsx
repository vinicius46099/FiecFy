import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import GreenButton from '../components/GreenButton'
import { MoreIcon } from '../components/Icons'
import api from '../services/api'
import { getToken } from '../utils/auth'
import TrackCard from '../components/TrackCard'

function Playlists() {
  const [playlists, setPlaylists] = useState([])
  const [title, setTitle] = useState('')
  const [editTitle, setEditTitle] = useState('')
  const [editPlaylistId, setEditPlaylistId] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [coverFilePlaylistId, setCoverFilePlaylistId] = useState(null)
  const [playlistMenuOpen, setPlaylistMenuOpen] = useState(false)
  const [editMode, setEditMode] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savingEdits, setSavingEdits] = useState(false)
  const [deletingPlaylist, setDeletingPlaylist] = useState(false)
  const [likedTracks, setLikedTracks] = useState([])
  const [searchParams, setSearchParams] = useSearchParams()
  const hasAccount = Boolean(getToken())
  const selectedId = searchParams.get('playlist')
  const selected = selectedId === 'liked'
    ? { id: 'liked-tracks', title: 'Músicas curtidas', external_tracks: likedTracks }
    : playlists.find((playlist) => String(playlist.id) === selectedId) ?? null

  const loadPlaylists = useCallback(async () => {
    try {
      const { data } = await api.get('/playlists')
      const items = Array.isArray(data) ? data : data.data ?? []
      setPlaylists(items)
      const likedResponse = await api.get('/liked-tracks')
      setLikedTracks(likedResponse.data.data ?? [])
    } catch {
      toast.error('Não foi possível carregar suas bibliotecas')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (hasAccount) void Promise.resolve().then(loadPlaylists)
  }, [hasAccount, loadPlaylists])

  async function handleCreate(event) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) return
    setSaving(true)
    try {
      const { data } = await api.post('/playlists', { title: cleanTitle })
      setPlaylists((current) => [data.data ?? data, ...current])
      window.dispatchEvent(new Event('playlists-updated'))
      setTitle('')
      toast.success('Biblioteca criada!')
    } catch (error) {
      toast.error(error.response?.status === 422 ? 'Digite um nome válido' : 'Não foi possível criar a biblioteca')
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdatePlaylist(event) {
    event.preventDefault()
    if (!selected || selected.id === 'liked-tracks') return

    const formData = new FormData()
    formData.append('_method', 'PUT')
    if (editMode === 'name') formData.append('title', (editPlaylistId === selected.id ? editTitle : selected.title).trim())
    if (editMode === 'cover' && coverFilePlaylistId === selected.id && coverFile) formData.append('cover', coverFile)

    setSavingEdits(true)
    try {
      const { data } = await api.post(`/playlists/${selected.id}`, formData)
      const updatedPlaylist = data.data ?? data
      setPlaylists((current) => current.map((playlist) => String(playlist.id) === String(updatedPlaylist.id) ? updatedPlaylist : playlist))
      setEditPlaylistId(null)
      setCoverFile(null)
      setCoverFilePlaylistId(null)
      setEditMode(null)
      window.dispatchEvent(new Event('playlists-updated'))
      toast.success('Playlist atualizada!')
    } catch (error) {
      const message = error.response?.data?.errors?.cover?.[0] ?? error.response?.data?.errors?.title?.[0]
      toast.error(message ?? 'Não foi possível atualizar a playlist')
    } finally {
      setSavingEdits(false)
    }
  }

  async function handleDeletePlaylist() {
    if (!selected || selected.id === 'liked-tracks' || deletingPlaylist) return
    const confirmed = window.confirm(`Quer apagar a playlist "${selected.title}"? Essa ação não pode ser desfeita.`)
    if (!confirmed) return

    setDeletingPlaylist(true)
    try {
      await api.delete(`/playlists/${selected.id}`)
      setPlaylists((current) => current.filter((playlist) => String(playlist.id) !== String(selected.id)))
      setSearchParams({})
      setPlaylistMenuOpen(false)
      window.dispatchEvent(new Event('playlists-updated'))
      toast.success('Playlist apagada.')
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Não foi possível apagar a playlist')
    } finally {
      setDeletingPlaylist(false)
    }
  }

  async function removeTrack(trackId) {
    try {
      if (selected.id === 'liked-tracks') {
        const { data } = await api.delete(`/liked-tracks/${encodeURIComponent(trackId)}`)
        setLikedTracks(data.data ?? [])
        toast.success('Removida das músicas curtidas')
        return
      }
      await api.delete(`/playlists/${selected.id}/external-tracks/${encodeURIComponent(trackId)}`)
      const updated = { ...selected, external_tracks: (selected.external_tracks ?? []).filter((track) => track.id !== trackId) }
      setPlaylists((current) => current.map((item) => item.id === updated.id ? updated : item))
      toast.success('Música removida da biblioteca')
    } catch {
      toast.error('Não foi possível remover a música')
    }
  }

  async function toggleLike(track) {
    const isLiked = likedTracks.some((item) => item.id === track.id)
    try {
      const { data } = isLiked
        ? await api.delete(`/liked-tracks/${encodeURIComponent(track.id)}`)
        : await api.post('/liked-tracks', { track })
      setLikedTracks(data.data ?? [])
    } catch {
      toast.error('Não foi possível atualizar suas músicas curtidas')
    }
  }

  if (!hasAccount) return (
    <section className="mx-auto mt-10 max-w-xl rounded-2xl border border-pink-900/40 bg-zinc-950/80 p-8 text-center">
      <h1 className="text-2xl font-bold">Entre para criar bibliotecas</h1>
      <p className="mt-2 text-zinc-400">Entre ou crie uma conta para salvar suas músicas.</p>
      <div className="mt-6 flex justify-center gap-3"><Link to="/login" className="rounded-full border border-white/15 px-5 py-3 font-semibold">Entrar</Link><Link to="/cadastro" className="rounded-full bg-pink-600 px-5 py-3 font-semibold">Criar conta</Link></div>
    </section>
  )

  if (selected) {
    const tracks = selected.external_tracks ?? []
    return (
      <section className="mx-auto max-w-6xl">
        <button type="button" onClick={() => setSearchParams({})} className="mb-5 text-sm text-pink-300 hover:text-pink-200">← Todas as bibliotecas</button>
        <div className="relative mb-8 flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          {selected.cover_url ? <img src={selected.cover_url} alt="" className="h-28 w-28 rounded-xl object-cover" /> : <div className="flex h-28 w-28 items-center justify-center rounded-xl bg-pink-700 text-5xl">♫</div>}
          <div className="min-w-0 flex-1"><p className="text-sm uppercase tracking-widest text-pink-300">Biblioteca</p><h1 className="mt-1 truncate text-3xl font-bold">{selected.title}</h1><p className="mt-2 text-zinc-400">{tracks.length} músicas salvas</p></div>
          {selected.id !== 'liked-tracks' && <div className="relative self-start">
            <button type="button" onClick={() => setPlaylistMenuOpen((open) => !open)} aria-label="Opções da playlist" aria-expanded={playlistMenuOpen} aria-haspopup="menu" className="rounded-full p-2 text-zinc-300 transition hover:bg-white/10 hover:text-white"><MoreIcon /></button>
            {playlistMenuOpen && <div role="menu" className="absolute right-0 top-11 z-20 min-w-44 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 p-1 shadow-xl">
              <button type="button" role="menuitem" onClick={() => { setEditMode('name'); setEditTitle(selected.title); setEditPlaylistId(selected.id); setPlaylistMenuOpen(false) }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10">Mudar nome</button>
              <button type="button" role="menuitem" onClick={() => { setEditMode('cover'); setCoverFile(null); setCoverFilePlaylistId(selected.id); setPlaylistMenuOpen(false) }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10">Alterar Foto</button>
              <button type="button" role="menuitem" onClick={handleDeletePlaylist} disabled={deletingPlaylist} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-rose-300 hover:bg-rose-500/10 disabled:opacity-50">{deletingPlaylist ? 'Apagando…' : 'Apagar playlist'}</button>
            </div>}
          </div>}
        </div>
        {editMode && selected.id !== 'liked-tracks' && <form onSubmit={handleUpdatePlaylist} className="mb-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-end">
          {editMode === 'name' ? <label className="flex-1 text-sm font-semibold text-zinc-200">Novo nome<input value={editPlaylistId === selected.id ? editTitle : selected.title} onChange={(event) => { setEditPlaylistId(selected.id); setEditTitle(event.target.value) }} maxLength={255} required autoFocus className="mt-2 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 font-normal text-white outline-none focus:border-pink-400/70" /></label> : <label className="flex-1 text-sm font-semibold text-zinc-200">Nova foto da playlist<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { setCoverFilePlaylistId(selected.id); setCoverFile(event.target.files?.[0] ?? null) }} className="mt-2 block w-full text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-pink-600 file:px-3 file:py-2 file:font-semibold file:text-white hover:file:bg-pink-500" /><span className="mt-1 block text-xs font-normal text-zinc-500">JPG, PNG ou WebP; até 5 MB. {coverFilePlaylistId === selected.id ? coverFile?.name : ''}</span></label>}
          <div className="flex gap-2"><button type="button" onClick={() => setEditMode(null)} className="rounded-full border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Cancelar</button><GreenButton type="submit" disabled={savingEdits || (editMode === 'name' ? !(editPlaylistId === selected.id ? editTitle : selected.title).trim() : !(coverFilePlaylistId === selected.id && coverFile))}>{savingEdits ? 'Salvando...' : 'Salvar'}</GreenButton></div>
        </form>}        {tracks.length === 0 ? <p className="rounded-xl border border-dashed border-white/15 p-10 text-center text-zinc-400">Esta biblioteca está vazia. Adicione músicas pela busca.</p> : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {tracks.map((track) => <article key={track.id} className="rounded-xl border border-white/10 bg-white/[0.04] p-3"><TrackCard track={track} queue={tracks} liked={likedTracks.some((item) => item.id === track.id)} onToggleLike={toggleLike} onRemove={removeTrack} removeLabel={selected.id === 'liked-tracks' ? 'Remover das curtidas' : 'Remover da playlist'} playlists={playlists} /></article>)}
          </div>
        )}
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-6xl">
      <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-pink-300">Sua coleção</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">Minhas bibliotecas</h1><p className="mt-2 text-zinc-400">Crie bibliotecas e guarde nelas as músicas que encontrar.</p></div>
      <form onSubmit={handleCreate} className="mb-8 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-end">
        <label className="flex-1 text-sm font-semibold text-zinc-200">Nome da biblioteca<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={255} required placeholder="Ex.: Músicas para relaxar" className="mt-2 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 font-normal text-white outline-none placeholder:text-zinc-500 focus:border-pink-400/70" /></label>
        <GreenButton type="submit" disabled={saving || !title.trim()}>{saving ? 'Criando...' : '+ Criar biblioteca'}</GreenButton>
      </form>
      {loading ? <p className="py-10 text-center text-zinc-400">Carregando bibliotecas...</p> : playlists.length === 0 ? <div className="rounded-2xl border border-dashed border-white/15 px-6 py-14 text-center"><p className="text-lg font-semibold">Sua primeira biblioteca começa aqui</p><p className="mt-2 text-sm text-zinc-400">Crie uma biblioteca para começar a guardar músicas.</p></div> : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <Link to="/playlists?playlist=liked" className="group rounded-2xl border border-pink-500/30 bg-pink-950 p-3 text-left transition hover:-translate-y-1 hover:border-pink-400/60"><div className="flex aspect-square w-full items-center justify-center rounded-xl bg-pink-500/15 text-pink-400"><svg viewBox="0 0 24 24" className="h-16 w-16" fill="currentColor" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg></div><h2 className="mt-3 truncate font-semibold">Músicas curtidas</h2><p className="mt-1 text-sm text-zinc-400">{likedTracks.length} músicas</p><p className="mt-2 text-xs text-pink-300">Abrir biblioteca →</p></Link>
          {playlists.map((playlist) => <Link to={`/playlists?playlist=${playlist.id}`} key={playlist.id} className="group rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-left transition hover:-translate-y-1 hover:border-pink-500/40 hover:bg-white/[0.07]">{playlist.cover_url ? <img src={playlist.cover_url} alt="" className="aspect-square w-full rounded-xl object-cover" /> : <div className="flex aspect-square w-full items-center justify-center rounded-xl bg-pink-800 text-5xl text-white/80">♫</div>}<h2 className="mt-3 truncate font-semibold">{playlist.title}</h2><p className="mt-1 text-sm text-zinc-400">{(playlist.songs_count ?? playlist.songs?.length ?? 0) + (playlist.external_tracks?.length ?? 0)} músicas</p><p className="mt-2 text-xs text-pink-300">Abrir biblioteca →</p></Link>)}
        </div>
      )}
    </section>
  )
}

export default Playlists
