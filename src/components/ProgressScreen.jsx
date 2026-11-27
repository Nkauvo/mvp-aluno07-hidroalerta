import { useState } from 'react'
import { Check, Droplet, LogOut, Pencil, Plus, Target, Trash2, X } from 'lucide-react'

function formatTime(isoString) {
  if (!isoString) return '--:--'
  return new Date(isoString).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ProgressScreen({
  user,
  records,
  dailyGoal,
  loading,
  onUpdateGoal,
  onUpdateRecord,
  onDeleteRecord,
  onQuickAdd,
  onGoToRegister,
  onSignOut,
}) {
  const [editingGoal, setEditingGoal] = useState(false)
  const [goalInput, setGoalInput] = useState(String(dailyGoal))
  const [editingId, setEditingId] = useState(null)
  const [editAmount, setEditAmount] = useState('')

  const totalMl = records.reduce((sum, item) => sum + Number(item.quantidade_ml || 0), 0)
  const progressPct = Math.min(100, Math.round((totalMl / Math.max(dailyGoal, 1)) * 100))
  const remainingMl = Math.max(0, dailyGoal - totalMl)

  async function handleSaveGoal(event) {
    event.preventDefault()
    await onUpdateGoal(goalInput)
    setEditingGoal(false)
  }

  async function handleSaveRecordEdit(id) {
    await onUpdateRecord(id, editAmount)
    setEditingId(null)
    setEditAmount('')
  }

  return (
    <div className="flex flex-1 flex-col justify-between gap-4 px-4 pt-safe pb-4">
      {/* Zona Superior — Resumo da Meta e Feed CRUD */}
      <div className="space-y-4">
        <header className="flex items-center justify-between pt-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
              {user?.isDemo ? 'Modo Demo Local' : 'Supabase Conectado'}
            </p>
            <h1 className="text-xl font-bold text-slate-900">Meta Diária & Progresso</h1>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-xs hover:bg-slate-50"
            title="Sair da conta"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </header>

        {/* Card Principal de Progresso */}
        <section className="rounded-3xl bg-gradient-to-br from-sky-600 to-cyan-600 p-5 text-white shadow-lg shadow-sky-600/20">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-sky-100">Consumido hoje</span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold">{totalMl}</span>
                <span className="text-sm font-medium text-sky-100">/ {dailyGoal} ml</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/20 px-3 py-1.5 text-sm font-bold backdrop-blur-xs">
              {progressPct}%
            </div>
          </div>

          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-sky-100">
            <span>
              {remainingMl === 0
                ? 'Meta diária atingida! Excelente hidratação.'
                : `Faltam ${remainingMl} ml para completar sua meta`}
            </span>
            <button
              type="button"
              onClick={() => {
                setGoalInput(String(dailyGoal))
                setEditingGoal((prev) => !prev)
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 font-semibold text-white hover:bg-white/30"
            >
              <Target className="h-3.5 w-3.5" />
              Meta
            </button>
          </div>

          {editingGoal && (
            <form onSubmit={handleSaveGoal} className="mt-3 flex gap-2">
              <input
                type="number"
                min={500}
                max={10000}
                step={100}
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none"
                placeholder="Ex: 2500"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white"
              >
                Salvar
              </button>
            </form>
          )}
        </section>

        {/* Feed / Listagem CRUD de Registros do Dia */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">
              Registros de Hoje ({records.length})
            </h2>
            <span className="text-xs text-slate-400">Tabela: registros_agua</span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              Carregando registros...
            </div>
          ) : records.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
              <p className="text-sm font-medium text-slate-600">
                Nenhum copo registrado hoje ainda.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Use os atalhos na Thumb Zone abaixo para registrar o primeiro!
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {records.map((item) => {
                const isEditing = editingId === item.id
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-3.5 py-3 shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                        <Droplet className="h-5 w-5" />
                      </div>
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={50}
                            max={5000}
                            step={50}
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            className="w-24 rounded-lg border border-sky-400 px-2 py-1 text-sm font-semibold text-slate-900 outline-none"
                          />
                          <span className="text-xs text-slate-500">ml</span>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {item.quantidade_ml} ml
                          </p>
                          <p className="text-xs text-slate-400">
                            Registrado às {formatTime(item.hora)}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSaveRecordEdit(item.id)}
                            className="rounded-xl bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100"
                            aria-label="Salvar edição"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                            aria-label="Cancelar edição"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id)
                              setEditAmount(String(item.quantidade_ml))
                            }}
                            className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-sky-50 hover:text-sky-700"
                            aria-label="Editar registro"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(item.id)}
                            className="rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                            aria-label="Excluir registro"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Zona Inferior (Thumb Zone — Ações rápidas com o polegar) */}
      <div className="sticky bottom-2 space-y-2 rounded-3xl border border-slate-200/80 bg-white/95 p-3 shadow-lg backdrop-blur-md">
        <div className="grid grid-cols-3 gap-2">
          {[200, 300, 500].map((ml) => (
            <button
              key={ml}
              type="button"
              onClick={() => onQuickAdd(ml)}
              className="rounded-2xl bg-sky-50 py-2.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100 active:scale-95"
            >
              +{ml} ml
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onGoToRegister}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          Registrar Copo & Agendar Alerta
        </button>
      </div>
    </div>
  )
}
