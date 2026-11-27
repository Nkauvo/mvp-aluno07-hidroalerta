import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || ''

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('seu-projeto') &&
  !supabaseAnonKey.includes('sua-chave')

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

const DEMO_USER_KEY = 'hidroalerta_demo_user'
const DEMO_RECORDS_KEY = 'hidroalerta_demo_records'
const DEMO_GOAL_KEY = 'hidroalerta_demo_goal'

export function getTodayDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function readDemoRecords() {
  try {
    const raw = localStorage.getItem(DEMO_RECORDS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeDemoRecords(records) {
  localStorage.setItem(DEMO_RECORDS_KEY, JSON.stringify(records))
}

export function getDemoSession() {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function startDemoSession(email = 'aluno07@hidroalerta.app') {
  const demoUser = {
    id: 'demo-user-07',
    email,
    isDemo: true,
  }
  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser))

  // Pre-popula registros de exemplo apenas na primeira vez para facilitar o kickoff
  if (!localStorage.getItem(DEMO_RECORDS_KEY)) {
    const today = getTodayDateString()
    const now = Date.now()
    const seed = [
      {
        id: crypto.randomUUID(),
        user_id: demoUser.id,
        quantidade_ml: 300,
        data_registro: today,
        hora: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: crypto.randomUUID(),
        user_id: demoUser.id,
        quantidade_ml: 500,
        data_registro: today,
        hora: new Date(now - 50 * 60 * 1000).toISOString(),
      },
    ]
    writeDemoRecords(seed)
  }

  return demoUser
}

export function clearDemoSession() {
  localStorage.removeItem(DEMO_USER_KEY)
}

export async function signInWithEmail(email, password) {
  if (!supabase) {
    throw new Error('Supabase não configurado no .env. Use o Modo Demo Local ou configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.')
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.user
}

export async function signUpWithEmail(email, password) {
  if (!supabase) {
    throw new Error('Supabase não configurado no .env. Use o Modo Demo Local ou configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.')
  }
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return data
}

export async function signOutUser() {
  clearDemoSession()
  if (supabase) {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }
}

export async function listTodayRecords(user) {
  const today = getTodayDateString()

  if (!supabase || user?.isDemo) {
    return readDemoRecords()
      .filter((item) => item.data_registro === today)
      .sort((a, b) => new Date(b.hora) - new Date(a.hora))
  }

  const { data, error } = await supabase
    .from('registros_agua')
    .select('id, user_id, quantidade_ml, data_registro, hora')
    .eq('user_id', user.id)
    .eq('data_registro', today)
    .order('hora', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function createWaterRecord(user, quantidadeMl) {
  const amount = Number(quantidadeMl)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 5000) {
    throw new Error('Informe uma quantidade válida entre 1 ml e 5000 ml.')
  }

  const today = getTodayDateString()

  if (!supabase || user?.isDemo) {
    const record = {
      id: crypto.randomUUID(),
      user_id: user.id,
      quantidade_ml: Math.round(amount),
      data_registro: today,
      hora: new Date().toISOString(),
    }
    const records = readDemoRecords()
    writeDemoRecords([record, ...records])
    return record
  }

  const { data, error } = await supabase
    .from('registros_agua')
    .insert({
      user_id: user.id,
      quantidade_ml: Math.round(amount),
      data_registro: today,
    })
    .select('id, user_id, quantidade_ml, data_registro, hora')
    .single()

  if (error) throw error
  return data
}

export async function updateWaterRecord(user, recordId, quantidadeMl) {
  const amount = Number(quantidadeMl)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 5000) {
    throw new Error('Informe uma quantidade válida entre 1 ml e 5000 ml.')
  }

  if (!supabase || user?.isDemo) {
    const updated = readDemoRecords().map((item) =>
      item.id === recordId ? { ...item, quantidade_ml: Math.round(amount) } : item
    )
    writeDemoRecords(updated)
    return updated.find((item) => item.id === recordId)
  }

  const { data, error } = await supabase
    .from('registros_agua')
    .update({ quantidade_ml: Math.round(amount) })
    .eq('id', recordId)
    .eq('user_id', user.id)
    .select('id, user_id, quantidade_ml, data_registro, hora')
    .single()

  if (error) throw error
  return data
}

export async function deleteWaterRecord(user, recordId) {
  if (!supabase || user?.isDemo) {
    const filtered = readDemoRecords().filter((item) => item.id !== recordId)
    writeDemoRecords(filtered)
    return
  }

  const { error } = await supabase
    .from('registros_agua')
    .delete()
    .eq('id', recordId)
    .eq('user_id', user.id)

  if (error) throw error
}

export async function getDailyGoal(user) {
  const fallbackGoal = Number(localStorage.getItem(DEMO_GOAL_KEY)) || 2500

  if (!supabase || user?.isDemo) {
    return fallbackGoal
  }

  const { data, error } = await supabase
    .from('metas_agua')
    .select('meta_diaria_ml')
    .eq('user_id', user.id)
    .maybeSingle()

  // Caso a tabela opcional metas_agua ainda não tenha sido criada, usa fallback local sem quebrar o app
  if (error) {
    return fallbackGoal
  }

  return data?.meta_diaria_ml ?? fallbackGoal
}

export async function saveDailyGoal(user, goalMl) {
  const goal = Math.round(Number(goalMl))
  if (!Number.isFinite(goal) || goal < 500 || goal > 10000) {
    throw new Error('A meta diária deve estar entre 500 ml e 10.000 ml.')
  }

  localStorage.setItem(DEMO_GOAL_KEY, String(goal))

  if (!supabase || user?.isDemo) {
    return goal
  }

  const { error } = await supabase.from('metas_agua').upsert({
    user_id: user.id,
    meta_diaria_ml: goal,
    updated_at: new Date().toISOString(),
  })

  if (error) {
    // Mantém funcionamento local se metas_agua não estiver criada no Postgres
    return goal
  }

  return goal
}
