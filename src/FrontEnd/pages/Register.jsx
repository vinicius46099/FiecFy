import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import GreenButton from '../components/GreenButton'
import { register } from '../services/authService'
import { getToken } from '../utils/auth'

const inputClass = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-zinc-500 outline-none transition focus:border-pink-400/70 focus:ring-2 focus:ring-pink-500/20'

function Register() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false)
  const [loading, setLoading] = useState(false)

  if (getToken()) return <Navigate to="/" replace />

  async function handleSubmit(event) {
    event.preventDefault()

    if (password !== passwordConfirmation) {
      toast.error('As senhas não coincidem')
      return
    }

    setLoading(true)
    try {
      const cleanEmail = email.trim()
      const result = await register(name.trim(), cleanEmail, password)
      if (result.email_verification_required === false) {
        toast.success('Conta criada. Agora você já pode entrar.')
        navigate('/login', { replace: true })
        return
      }
      if (result.verification_sent === false) {
        toast.error('A conta foi criada, mas o e-mail não saiu. Você pode pedir outro código na próxima tela.')
      }
      navigate(`/verificar-email?email=${encodeURIComponent(cleanEmail)}`, { replace: true })
    } catch (error) {
      if (!error.response) {
        toast.error('Não foi possível conectar ao servidor')
      } else if (error.response.status === 422) {
        const errors = error.response.data?.errors
        const message = errors?.email?.[0] ?? errors?.name?.[0] ?? errors?.password?.[0]
        toast.error(message ?? 'Confira os dados e tente novamente')
      } else {
        toast.error(error.response.data?.message ?? 'Não foi possível criar a conta. Tente novamente.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#09070c] px-4 py-10 text-white">
      <section className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/80 shadow-2xl shadow-black/50">
        <div className="p-7 sm:p-10 lg:p-14">
          <div className="mb-8 md:hidden">
            <p className="text-sm font-bold tracking-wide text-pink-300">♫ AIRPLL</p>
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-pink-300">Cadastro</p>
          <h2 className="mt-2 text-3xl font-bold">Crie sua conta</h2>
          <p className="mt-2 text-sm text-zinc-400">Você receberá um código para confirmar seu e-mail.</p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-200">
              Nome
              <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={255} required placeholder="Seu nome" />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-200">
              E-mail
              <input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={255} required placeholder="voce@email.com" />
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-200">
              Senha <span className="font-normal text-zinc-500">(mínimo de 6 caracteres)</span>
              <span className="relative">
                <input className={`${inputClass} pr-20`} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={6} required placeholder="Crie uma senha" />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-pressed={showPassword} className="absolute inset-y-0 right-3 text-xs font-semibold text-pink-300 hover:text-pink-200">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                    {showPassword ? <><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1.1-1.3 2.5-2.7 3.8M6.2 6.2C3.9 7.7 2.8 10 2.5 12c.5 1.2 1.5 2.8 3.1 4.1A9.9 9.9 0 0012 19c1.1 0 2.1-.2 3-.5" /></> : <><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></>}
                  </svg>
                </button>
              </span>
            </label>

            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-200">
              Confirme a senha
              <span className="relative">
                <input className={`${inputClass} pr-20`} type={showPasswordConfirmation ? 'text' : 'password'} value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} autoComplete="new-password" minLength={6} required placeholder="Digite a senha novamente" />
                <button type="button" onClick={() => setShowPasswordConfirmation((visible) => !visible)} aria-pressed={showPasswordConfirmation} className="absolute inset-y-0 right-3 text-xs font-semibold text-pink-300 hover:text-pink-200">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                    {showPasswordConfirmation ? <><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1.1-1.3 2.5-2.7 3.8M6.2 6.2C3.9 7.7 2.8 10 2.5 12c.5 1.2 1.5 2.8 3.1 4.1A9.9 9.9 0 0012 19c1.1 0 2.1-.2 3-.5" /></> : <><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></>}
                  </svg>
                </button>
              </span>
            </label>

            <GreenButton type="submit" fullWidth disabled={loading}>
              {loading ? 'Criando conta...' : 'Criar conta'}
            </GreenButton>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-400">
            Já tem uma conta? <Link to="/login" className="font-semibold text-pink-300 underline-offset-4 hover:text-pink-200 hover:underline">Entrar</Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Register

