import { useRef, useState } from 'react'
import { toast } from 'react-toastify'
import api from '../services/api'
import { getUser } from '../utils/auth'

function ProfileBadge() {
  const [user, setUser] = useState(() => getUser() ?? {})
  const [uploading, setUploading] = useState(false)
  const fileInput = useRef(null)
  const name = user.name ?? user.nome ?? user.email ?? 'Meu Perfil'
  const avatarUrl = user.avatar_url?.replace('/storage/', '/media/')

  async function handlePhotoChange(event) {
    const photo = event.target.files?.[0]
    if (!photo) return

    const formData = new FormData()
    formData.append('photo', photo)
    setUploading(true)
    try {
      const { data } = await api.post('/profile/photo', formData)
      const updatedUser = { ...user, avatar_url: data.avatar_url }
      localStorage.setItem('fiecfy_user', JSON.stringify(updatedUser))
      setUser(updatedUser)
      toast.success('Foto de perfil atualizada!')
    } catch (error) {
      const message = error.response?.data?.errors?.photo?.[0]
      toast.error(message ?? 'Não foi possível atualizar a foto de perfil')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="hidden" aria-label="Escolher foto de perfil" />
      <button type="button" onClick={() => fileInput.current?.click()} disabled={uploading} aria-label="Trocar foto de perfil" title="Trocar foto de perfil" className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pink-500 text-sm font-bold text-white ring-2 ring-transparent transition hover:ring-pink-300 disabled:opacity-60">
        {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : name.charAt(0).toUpperCase()}
      </button>
      <p className="hidden max-w-32 truncate text-sm sm:block">{uploading ? 'Enviando foto…' : name}</p>
    </div>
  )
}

export default ProfileBadge
