import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import GreenButton from '../components/GreenButton'
import { login } from '../services/authService'
import { getToken, saveSession } from '../utils/auth'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [unverifiedEmail, setUnverifiedEmail] = useState('')

  // Quem já está logado não precisa ver o login
  if (getToken()) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)

    try {
      const { token, user } = await login(email.trim(), password)
      saveSession(token, user)
      toast.success('Login realizado com sucesso!')
      navigate('/', { replace: true })
    } catch (error) {
      if (!error.response) {
        toast.error('Não foi possível conectar ao servidor')
      } else if (error.response.status === 422) {
        const errors = error.response.data?.errors
        const message = errors?.email?.[0] ?? errors?.password?.[0]
        toast.error(message ?? 'Confira o formato do e-mail e a senha')
      } else if (error.response.status === 401) {
        toast.error('E-mail ou senha incorretos')
      } else if (error.response.status === 403) {
        setUnverifiedEmail(error.response.data?.email ?? email.trim())
        toast.error(error.response.data?.message ?? 'Acesso negado')
      } else {
        toast.error(error.response.data?.message ?? 'Erro inesperado. Tente novamente mais tarde')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-black/70 border border-pink-900/50 backdrop-blur rounded-xl p-8 flex flex-col gap-5 shadow-2xl shadow-pink-950/30">
        <h1 className="text-3xl font-bold text-center text-pink-300">AIRPLL</h1>
        <h2 className="text-xl font-semibold text-center">Entre para continuar</h2>

        <label className="flex flex-col gap-2 text-sm font-semibold">
          E-mail
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            maxLength={255}
            placeholder="seu@email.com"
            required
            className="bg-zinc-900 rounded-md px-4 py-3 font-normal outline-none focus:ring-2 focus:ring-pink-500"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-semibold">
          Senha
          <span className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sua senha"
              required
              className="w-full rounded-md bg-zinc-900 px-4 py-3 pr-20 font-normal outline-none focus:ring-2 focus:ring-pink-500"
            />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-pressed={showPassword} className="absolute inset-y-0 right-3 text-xs font-semibold text-pink-300 hover:text-pink-200">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                {showPassword ? <><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1.1-1.3 2.5-2.7 3.8M6.2 6.2C3.9 7.7 2.8 10 2.5 12c.5 1.2 1.5 2.8 3.1 4.1A9.9 9.9 0 0012 19c1.1 0 2.1-.2 3-.5" /></> : <><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></>}
              </svg>
            </button>
          </span>
        </label>

        <GreenButton type="submit" fullWidth disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar'}
        </GreenButton>

        <p className="text-center text-sm text-zinc-300">
          Ainda não tem conta? <Link to="/cadastro" className="font-semibold text-pink-300 hover:text-pink-200 underline">Cadastre-se</Link>
        </p>

        {unverifiedEmail && (
          <Link
            to={`/verificar-email?email=${encodeURIComponent(unverifiedEmail)}`}
            className="text-center text-sm font-semibold text-pink-300 underline hover:text-pink-200"
          >
            Reenviar confirmação de e-mail
          </Link>
        )}
      </form>
    </div>
  )
}

export default Login
