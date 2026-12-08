import axios from 'axios'
import { clearSession, getToken } from '../utils/auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  timeout: 15000,
  headers: { Accept: 'application/json' },
})

// Envia o token JWT em toda requisição
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Token expirado/inválido: limpa a sessão e volta para o login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/login')
    if (error.response?.status === 401 && !isLoginRequest && getToken()) {
      clearSession()
      window.location.replace('/login')
    }
    return Promise.reject(error)
  },
)

export default api
