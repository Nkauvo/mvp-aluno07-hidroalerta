import { useEffect, useState } from 'react'
import { Bell, BellOff, BellRing, Clock, Droplets, Plus, Smartphone } from 'lucide-react'
import {
  cancelAllReminders,
  checkNotificationPermission,
  getPendingReminders,
  isNativeMobile,
  scheduleWaterReminder,
  sendTestNotificationNow,
} from '../lib/notifications'

const QUICK_VOLUMES = [200, 300, 500, 750]
const INTERVAL_OPTIONS = [30, 45, 60, 90]

function formatScheduleTime(isoString) {
  if (!isoString) return 'Em breve'
  return new Date(isoString).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function RegisterAlertScreen({ onAddWater, onNotify }) {
  const [selectedMl, setSelectedMl] = useState(300)
  const [customMl, setCustomMl] = useState('')
  const [intervalMinutes, setIntervalMinutes] = useState(60)
  const [customNote, setCustomNote] = useState('')
  const [permission, setPermission] = useState('prompt')
  const [pendingReminders, setPendingReminders] = useState([])
  const [submittingWater, setSubmittingWater] = useState(false)
  const [submittingAlert, setSubmittingAlert] = useState(false)

  async function refreshNotificationState() {
    const [perm, pending] = await Promise.all([
      checkNotificationPermission(),
      getPendingReminders(),
    ])
    setPermission(perm)
    setPendingReminders(pending)
  }

  useEffect(() => {
    let active = true
    Promise.all([checkNotificationPermission(), getPendingReminders()]).then(
      ([perm, pending]) => {
        if (!active) return
        setPermission(perm)
        setPendingReminders(pending)
      }
    )
    return () => {
      active = false
    }
  }, [])

  async function handleRegisterWater(event) {
    event.preventDefault()
    const amount = customMl ? Number(customMl) : selectedMl
    setSubmittingWater(true)
    try {
      await onAddWater(amount)
      setCustomMl('')
    } finally {
      setSubmittingWater(false)
    }
  }

  async function handleScheduleAlert() {
    setSubmittingAlert(true)
    try {
      const reminder = await scheduleWaterReminder({
        intervalMinutes,
        customNote,
      })
      await refreshNotificationState()
      onNotify(
        `Alerta agendado para daqui ${reminder.intervalMinutes} min (${formatScheduleTime(reminder.scheduledAt)}).`
      )
    } catch (err) {
      onNotify(err.message || 'Erro ao agendar notificação.', 'error')
    } finally {
      setSubmittingAlert(false)
    }
  }

  async function handleTestNotification() {
    try {
      const msg = await sendTestNotificationNow()
      await refreshNotificationState()
      onNotify(msg)
    } catch (err) {
      onNotify(err.message || 'Erro ao testar notificação.', 'error')
    }
  }

  async function handleCancelAll() {
    await cancelAllReminders()
    await refreshNotificationState()
    onNotify('Lembretes pendentes cancelados.')
  }

  return (
    <div className="flex flex-1 flex-col justify-between gap-4 px-4 pt-safe pb-4">
      {/* Zona Superior — Status das Notificações Nativas */}
      <div className="space-y-4 pt-2">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
              Ação Nativa (@capacitor/local-notifications)
            </p>
            <h1 className="text-xl font-bold text-slate-900">Registrar Copo & Alertas</h1>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              isNativeMobile()
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-sky-50 text-sky-700'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            {isNativeMobile() ? 'Nativo' : 'Web Preview'}
          </span>
        </header>

        {/* Card de Status dos Lembretes */}
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                <BellRing className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Lembretes Agendados</h2>
                <p className="text-xs text-slate-500">
                  Permissão: <strong className="uppercase">{permission}</strong>
                </p>
              </div>
            </div>

            {pendingReminders.length > 0 && (
              <button
                type="button"
                onClick={handleCancelAll}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
              >
                <BellOff className="h-3.5 w-3.5" />
                Cancelar
              </button>
            )}
          </div>

          {pendingReminders.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
              Nenhum alerta ativo no momento. Escolha um intervalo na Thumb Zone abaixo para evitar
              esquecer da água enquanto usa o computador.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {pendingReminders.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl bg-sky-50 px-3 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-sky-900">{item.title}</p>
                    <p className="text-sky-700">{item.body}</p>
                  </div>
                  <div className="ml-2 shrink-0 text-right font-semibold text-sky-800">
                    <Clock className="mx-auto mb-0.5 h-3.5 w-3.5" />
                    {formatScheduleTime(item.scheduledAt)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Zona Inferior (Thumb Zone — Registrar Copo + Agendar Alerta) */}
      <div className="space-y-3">
        {/* Bloco 1: Registrar Copo */}
        <form
          onSubmit={handleRegisterWater}
          className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Droplets className="h-4 w-4 text-sky-600" />
              Registrar Copo / Garrafa
            </span>
            <span className="text-xs font-semibold text-sky-600">
              {customMl ? `${customMl} ml` : `${selectedMl} ml`}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {QUICK_VOLUMES.map((ml) => (
              <button
                key={ml}
                type="button"
                onClick={() => {
                  setSelectedMl(ml)
                  setCustomMl('')
                }}
                className={`rounded-2xl py-2.5 text-xs font-bold transition ${
                  !customMl && selectedMl === ml
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {ml} ml
              </button>
            ))}
          </div>

          <div className="mt-2.5 flex gap-2">
            <input
              type="number"
              min={50}
              max={5000}
              step={50}
              value={customMl}
              onChange={(e) => setCustomMl(e.target.value)}
              placeholder="Outro valor (ml)"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
            />
            <button
              type="submit"
              disabled={submittingWater}
              className="flex shrink-0 items-center gap-1.5 rounded-2xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition active:scale-95 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              Registrar
            </button>
          </div>
        </form>

        {/* Bloco 2: Agendar Alerta Nativo */}
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Bell className="h-4 w-4 text-sky-600" />
              Agendar Próximo Alerta
            </span>
            <span className="text-xs text-slate-500">A cada {intervalMinutes} min</span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {INTERVAL_OPTIONS.map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => setIntervalMinutes(min)}
                className={`rounded-2xl py-2.5 text-xs font-bold transition ${
                  intervalMinutes === min
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {min} min
              </button>
            ))}
          </div>

          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Mensagem personalizada (opcional)"
            className="mt-2.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
          />

          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleScheduleAlert}
              disabled={submittingAlert}
              className="col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition active:scale-[0.99] disabled:opacity-60"
            >
              <Bell className="h-4 w-4" />
              {submittingAlert ? 'Agendando...' : 'Agendar Alerta'}
            </button>
            <button
              type="button"
              onClick={handleTestNotification}
              className="rounded-2xl border border-slate-200 bg-slate-50 py-3.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 active:scale-95"
            >
              Testar 3s
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
