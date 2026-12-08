import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { resendVerification, verifyEmail, verifyEmailCode } from '../services/authService'

function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const verificationUrl = searchParams.get('url')
  const [email, setEmail] = useState(searchParams.get('email') ?? '')
  const [code, setCode] = useState('')
  const [status, setStatus] = useState(verificationUrl ? 'checking' : 'pending')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)

  useEffect(() => {
    if (!verificationUrl) return undefined

    let active = true
    verifyEmail(verificationUrl)
      .then((result) => {
        if (!active) return
        setStatus('success')
        setMessage(result.message ?? 'Seu e-mail foi confirmado.')
      })
      .catch((error) => {
        if (!active) return
        setStatus('error')
        setMessage(error.response?.data?.message ?? error.message ?? 'Não foi possível confirmar este link.')
      })

    return () => {
      active = false
    }
  }, [verificationUrl])

  async function handleResend() {
    setSending(true)
    setMessage('')
    try {
      const result = await resendVerification(email.trim())
      setStatus('sent')
      setMessage(result.message ?? 'Se esse e-mail estiver cadastrado e ainda não confirmado, enviaremos um novo código.')
    } catch (error) {
      const errors = error.response?.data?.errors
      setStatus('error')
      setMessage(errors?.email?.[0] ?? error.response?.data?.message ?? 'Não foi possível solicitar outro código.')
    } finally {
      setSending(false)
    }
  }

  async function handleVerifyCode(event) {
    event.preventDefault()
    setVerifying(true)
    setMessage('')
    try {
      const result = await verifyEmailCode(email.trim(), code)
      setStatus('success')
      setMessage(result.message ?? 'Seu e-mail foi confirmado.')
    } catch (error) {
      setStatus('error')
      setMessage(error.response?.data?.errors?.code?.[0] ?? error.response?.data?.message ?? 'Não foi possível confirmar o código.')
    } finally {
      setVerifying(false)
    }
  }

  const isConfirmed = status === 'success'
  const canEnterCode = ['pending', 'sent', 'error'].includes(status)

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 p-4 text-white">
      <section className="w-full max-w-lg rounded-2xl border border-pink-900/50 bg-black/70 p-8 text-center shadow-2xl shadow-pink-950/30 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-300">AIRPLL</p>
        <div className="mx-auto mt-6 flex size-14 items-center justify-center rounded-full bg-pink-500/15 text-2xl text-pink-300" aria-hidden="true">
          {status === 'checking' ? '…' : isConfirmed ? '✓' : '✉'}
        </div>

        <h1 className="mt-5 text-2xl font-bold sm:text-3xl">
          {status === 'checking' && 'Confirmando seu e-mail'}
          {isConfirmed && 'E-mail confirmado!'}
          {status === 'pending' && 'Confirme seu e-mail'}
          {status === 'sent' && 'Confira seu e-mail'}
          {status === 'error' && 'Código não confirmado'}
        </h1>

        <p className="mt-3 text-sm leading-6 text-zinc-300" aria-live="polite">
          {message || (status === 'pending'
            ? (email
              ? `Enviamos um código de confirmação para ${email}. Digite-o abaixo para ativar sua conta. O código expira em 15 minutos; confira também a pasta de spam.`
              : 'Informe o e-mail usado no cadastro e o código de seis dígitos enviado para sua caixa de entrada.')
            : 'Aguarde um instante.')}
        </p>

        {canEnterCode && (
          <form onSubmit={handleVerifyCode} className="mt-7 flex flex-col gap-3 text-left">
            <label htmlFor="verification-email" className="text-sm font-medium text-zinc-200">E-mail</label>
            <input
              id="verification-email"
              type="email"
              autoComplete="email"
              maxLength={255}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="voce@email.com"
              className="rounded-md bg-zinc-900 px-4 py-3 outline-none focus:ring-2 focus:ring-pink-500"
            />
            <label htmlFor="verification-code" className="mt-2 text-sm font-medium text-zinc-200">Código de 6 dígitos</label>
            <input
              id="verification-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="rounded-md bg-zinc-900 px-4 py-3 text-center text-xl tracking-[0.4em] outline-none focus:ring-2 focus:ring-pink-500"
            />
            <button
              type="submit"
              disabled={verifying}
              className="mt-2 rounded-md bg-pink-600 px-4 py-3 font-semibold transition hover:bg-pink-500 disabled:cursor-wait disabled:opacity-60"
            >
              {verifying ? 'Confirmando...' : 'Confirmar e-mail'}
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={sending}
              className="rounded-md border border-pink-500/50 px-4 py-3 font-semibold text-pink-300 transition hover:bg-pink-500/10 disabled:cursor-wait disabled:opacity-60"
            >
              {sending ? 'Enviando...' : 'Enviar novo código'}
            </button>
          </form>
        )}

        {isConfirmed && (
          <Link to="/login" className="mt-7 inline-flex rounded-md bg-pink-600 px-6 py-3 font-semibold transition hover:bg-pink-500">
            Ir para o login
          </Link>
        )}

        {(status === 'pending' || status === 'sent' || status === 'error') && (
          <p className="mt-6 text-sm text-zinc-400">
            <Link to="/login" className="font-semibold text-pink-300 underline hover:text-pink-200">Voltar para o login</Link>
          </p>
        )}
      </section>
    </main>
  )
}

export default VerifyEmail
