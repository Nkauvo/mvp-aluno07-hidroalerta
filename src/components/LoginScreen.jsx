import { useState } from 'react'
import { Droplets, Lock, Mail, Sparkles } from 'lucide-react'
import {
  isSupabaseConfigured,
  signInWithEmail,
  signUpWithEmail,
  startDemoSession,
} from '../lib/supabase'

export default function LoginScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setFeedback('')

    if (!email.trim() || password.length < 6) {
      setError('Informe um e-mail válido e uma senha com pelo menos 6 caracteres.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'login') {
        const user = await signInWithEmail(email.trim(), password)
        onAuthenticated(user)
      } else {
        const result = await signUpWithEmail(email.trim(), password)
        if (result.session?.user) {
          onAuthenticated(result.session.user)
        } else {
          setFeedback('Cadastro realizado! Verifique seu e-mail para confirmar a conta e entrar.')
          setMode('login')
        }
      }
    } catch (err) {
      setError(err.message || 'Não foi possível concluir a autenticação.')
    } finally {
      setLoading(false)
    }
  }

  function handleDemoAccess() {
    const demoUser = startDemoSession(email.trim() || 'aluno07@hidroalerta.app')
    onAuthenticated(demoUser)
  }

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-gradient-to-b from-sky-600 via-sky-500 to-cyan-50 px-5 pt-safe pb-safe">
      {/* Zona Superior (Visualização / Marca) */}
      <header className="pt-8 text-center text-white">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 shadow-lg ring-1 ring-white/30 backdrop-blur-sm">
          <Droplets className="h-9 w-9 text-white" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">HidroAlerta Diário</h1>
        <p className="mt-2 text-sm text-sky-100">
          Para quem passa horas no computador: metas diárias, registro rápido e alertas nativos.
        </p>
      </header>

      {/* Zona Inferior (Thumb Zone — Campos e Ações Principais no alcance do polegar) */}
      <section className="mb-3 rounded-3xl bg-white p-5 shadow-xl ring-1 ring-slate-200/80">
        <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
            }}
            className={`rounded-xl py-2.5 text-sm font-semibold transition ${
              mode === 'login'
                ? 'bg-white text-sky-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setError('')
            }}
            className={`rounded-xl py-2.5 text-sm font-semibold transition ${
              mode === 'signup'
                ? 'bg-white text-sky-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cadastrar
          </button>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
            Variáveis do Supabase não configuradas no <code>.env</code>. Você pode usar o{' '}
            <strong>Modo Demo Local</strong> abaixo para testar o fluxo completo.
          </div>
        )}

        {error && (
          <div className="mb-3 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {feedback && (
          <div className="mb-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
            {feedback}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              E-mail
            </span>
            <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 focus-within:border-sky-500 focus-within:bg-white">
              <Mail className="h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.email@estudante.com"
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Senha
            </span>
            <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 focus-within:border-sky-500 focus-within:bg-white">
              <Lock className="h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-2xl bg-sky-600 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/25 transition active:scale-[0.99] disabled:opacity-60"
          >
            {loading
              ? 'Conectando...'
              : mode === 'login'
                ? 'Entrar com Supabase'
                : 'Criar Conta no Supabase'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleDemoAccess}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 py-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-100 active:scale-[0.99]"
        >
          <Sparkles className="h-4 w-4" />
          Testar em Modo Demo Local
        </button>
      </section>
    </div>
  )
}
