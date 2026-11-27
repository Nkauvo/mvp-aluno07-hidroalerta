import { useCallback, useEffect, useState } from 'react'
import { BellPlus, Droplets } from 'lucide-react'
import LoginScreen from './components/LoginScreen'
import ProgressScreen from './components/ProgressScreen'
import RegisterAlertScreen from './components/RegisterAlertScreen'
import {
  createWaterRecord,
  deleteWaterRecord,
  getDailyGoal,
  getDemoSession,
  listTodayRecords,
  saveDailyGoal,
  signOutUser,
  supabase,
  updateWaterRecord,
} from './lib/supabase'

export default function App() {
  const [user, setUser] = useState(() => getDemoSession())
  const [activeTab, setActiveTab] = useState('progress')
  const [records, setRecords] = useState([])
  const [dailyGoal, setDailyGoal] = useState(2500)
  const [loadedUserId, setLoadedUserId] = useState(null)
  const [toast, setToast] = useState(null)
  const loadingRecords = Boolean(user) && loadedUserId !== user.id

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    window.clearTimeout(window.__hidroToastTimer)
    window.__hidroToastTimer = window.setTimeout(() => {
      setToast(null)
    }, 3500)
  }, [])

  useEffect(() => {
    if (!supabase) return undefined

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setUser(data.session.user)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user)
      } else if (!getDemoSession()) {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) return undefined
    let active = true

    Promise.all([listTodayRecords(user), getDailyGoal(user)])
      .then(([fetchedRecords, fetchedGoal]) => {
        if (!active) return
        setRecords(fetchedRecords)
        setDailyGoal(fetchedGoal)
      })
      .catch((err) => {
        if (!active) return
        showToast(err.message || 'Erro ao carregar registros de água.', 'error')
      })
      .finally(() => {
        if (active) setLoadedUserId(user.id)
      })

    return () => {
      active = false
    }
  }, [user, showToast])

  async function handleAddWater(quantidadeMl) {
    try {
      const created = await createWaterRecord(user, quantidadeMl)
      setRecords((prev) => [created, ...prev])
      showToast(`+${created.quantidade_ml} ml registrados!`)
    } catch (err) {
      showToast(err.message || 'Erro ao registrar copo.', 'error')
    }
  }

  async function handleUpdateRecord(id, quantidadeMl) {
    try {
      const updated = await updateWaterRecord(user, id, quantidadeMl)
      setRecords((prev) => prev.map((item) => (item.id === id ? updated : item)))
      showToast('Registro atualizado.')
    } catch (err) {
      showToast(err.message || 'Erro ao atualizar registro.', 'error')
    }
  }

  async function handleDeleteRecord(id) {
    try {
      await deleteWaterRecord(user, id)
      setRecords((prev) => prev.filter((item) => item.id !== id))
      showToast('Registro removido.')
    } catch (err) {
      showToast(err.message || 'Erro ao remover registro.', 'error')
    }
  }

  async function handleUpdateGoal(goalMl) {
    try {
      const savedGoal = await saveDailyGoal(user, goalMl)
      setDailyGoal(savedGoal)
      showToast(`Meta diária atualizada para ${savedGoal} ml.`)
    } catch (err) {
      showToast(err.message || 'Erro ao salvar meta diária.', 'error')
    }
  }

  async function handleSignOut() {
    await signOutUser()
    setUser(null)
    setRecords([])
    setLoadedUserId(null)
    setActiveTab('progress')
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-slate-50 shadow-2xl">
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-3 z-50 mx-auto max-w-sm px-4">
          <div
            className={`rounded-2xl px-4 py-3 text-center text-xs font-semibold text-white shadow-lg ${
              toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}

      {!user ? (
        <LoginScreen onAuthenticated={setUser} />
      ) : (
        <>
          <main className="flex flex-1 flex-col">
            {activeTab === 'progress' ? (
              <ProgressScreen
                user={user}
                records={records}
                dailyGoal={dailyGoal}
                loading={loadingRecords}
                onUpdateGoal={handleUpdateGoal}
                onUpdateRecord={handleUpdateRecord}
                onDeleteRecord={handleDeleteRecord}
                onQuickAdd={handleAddWater}
                onGoToRegister={() => setActiveTab('register')}
                onSignOut={handleSignOut}
              />
            ) : (
              <RegisterAlertScreen onAddWater={handleAddWater} onNotify={showToast} />
            )}
          </main>

          {/* Bottom Tab Bar fixa na Thumb Zone */}
          <nav
            aria-label="Navegação principal"
            className="sticky bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-slate-200 bg-white/95 px-4 pt-2 pb-safe backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setActiveTab('progress')}
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-bold transition ${
                activeTab === 'progress'
                  ? 'bg-sky-50 text-sky-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Droplets className="h-5 w-5" />
              Progresso
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('register')}
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-bold transition ${
                activeTab === 'register'
                  ? 'bg-sky-50 text-sky-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <BellPlus className="h-5 w-5" />
              Registrar & Alertas
            </button>
          </nav>
        </>
      )}
    </div>
  )
}
