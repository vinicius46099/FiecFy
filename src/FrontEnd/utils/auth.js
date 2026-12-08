const TOKEN_KEY = 'fiecfy_token'
const USER_KEY = 'fiecfy_user'
export function saveSession(token, user) {
  localStorage.removeItem('fiecfy_guest')
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user ?? {}))
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) ?? null
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem('fiecfy_guest')
}

export function isAuthenticated() {
  return Boolean(getToken())
}
