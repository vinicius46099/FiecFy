import api from './api'

export async function login(email, password) {
  const { data } = await api.post('/login', { email, password })
  const token = data.token ?? data.access_token ?? data.data?.token
  const user = data.user ?? data.usuario ?? data.data?.user ?? { email }

  if (!token) throw new Error('A resposta do login não trouxe o token')
  return { token, user }
}

export async function register(name, email, password) {
  const { data } = await api.post('/register', { name, email, password })
  return data
}

export async function resendVerification(email) {
  const { data } = await api.post('/email/verification-notification', { email })
  return data
}

export async function verifyEmailCode(email, code) {
  const { data } = await api.post('/email/verify-code', { email, code })
  return data
}

export async function verifyEmail(verificationUrl) {
  const apiBaseUrl = new URL(api.defaults.baseURL, window.location.origin)
  const requestedUrl = new URL(verificationUrl)
  const verificationPath = `${apiBaseUrl.pathname.replace(/\/$/, '')}/email/verify/`

  if (requestedUrl.origin !== apiBaseUrl.origin || !requestedUrl.pathname.startsWith(verificationPath)) {
    throw new Error('O link de confirmação não é válido para esta aplicação.')
  }

  const { data } = await api.get(requestedUrl.href)
  return data
}
