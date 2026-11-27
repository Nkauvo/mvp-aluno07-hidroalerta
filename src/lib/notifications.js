import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'

const REMINDER_STORAGE_KEY = 'hidroalerta_active_reminders'
const REMINDER_NOTIFICATION_ID = 7001
const TEST_NOTIFICATION_ID = 7002

export function isNativeMobile() {
  return Capacitor.isNativePlatform()
}

function readStoredReminders() {
  try {
    const raw = localStorage.getItem(REMINDER_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeStoredReminders(reminders) {
  localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(reminders))
}

export async function checkNotificationPermission() {
  if (isNativeMobile()) {
    const status = await LocalNotifications.checkPermissions()
    return status.display
  }

  if (typeof Notification === 'undefined') {
    return 'unsupported'
  }
  return Notification.permission === 'default' ? 'prompt' : Notification.permission
}

export async function requestNotificationPermission() {
  if (isNativeMobile()) {
    const status = await LocalNotifications.requestPermissions()
    return status.display
  }

  if (typeof Notification === 'undefined') {
    return 'unsupported'
  }

  const result = await Notification.requestPermission()
  return result === 'default' ? 'prompt' : result
}

export async function scheduleWaterReminder({ intervalMinutes, customNote }) {
  const minutes = Number(intervalMinutes)
  if (!Number.isFinite(minutes) || minutes < 1) {
    throw new Error('Escolha um intervalo válido em minutos.')
  }

  const permission = await requestNotificationPermission()
  if (permission === 'denied') {
    throw new Error('Permissão de notificação negada. Habilite nas configurações do dispositivo.')
  }

  const triggerDate = new Date(Date.now() + minutes * 60 * 1000)
  const title = 'Hora de beber água!'
  const body =
    customNote?.trim() ||
    `Pausa rápida no computador: tome um copo d'água (lembrete de ${minutes} min).`

  if (isNativeMobile()) {
    await LocalNotifications.cancel({
      notifications: [{ id: REMINDER_NOTIFICATION_ID }],
    })

    await LocalNotifications.schedule({
      notifications: [
        {
          id: REMINDER_NOTIFICATION_ID,
          title,
          body,
          schedule: {
            at: triggerDate,
            allowWhileIdle: true,
          },
          extra: {
            intervalMinutes: minutes,
          },
        },
      ],
    })
  } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    // No navegador, agenda um timeout enquanto a aba estiver aberta para demonstração
    window.clearTimeout(window.__hidroAlertaTimer)
    window.__hidroAlertaTimer = window.setTimeout(() => {
      new Notification(title, { body })
    }, minutes * 60 * 1000)
  }

  const reminderEntry = {
    id: REMINDER_NOTIFICATION_ID,
    title,
    body,
    intervalMinutes: minutes,
    scheduledAt: triggerDate.toISOString(),
    platform: isNativeMobile() ? 'capacitor-native' : 'web-preview',
  }
  writeStoredReminders([reminderEntry])
  return reminderEntry
}

export async function sendTestNotificationNow() {
  const permission = await requestNotificationPermission()
  if (permission === 'denied') {
    throw new Error('Permissão de notificação negada no dispositivo.')
  }

  const title = 'HidroAlerta Diário — Teste'
  const body = 'Notificação ativa! Lembre-se de hidratar-se enquanto estuda ou trabalha.'
  const triggerDate = new Date(Date.now() + 3000)

  if (isNativeMobile()) {
    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_NOTIFICATION_ID,
          title,
          body,
          schedule: { at: triggerDate, allowWhileIdle: true },
        },
      ],
    })
    return 'Notificação nativa disparada para daqui 3 segundos.'
  }

  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    window.setTimeout(() => {
      new Notification(title, { body })
    }, 3000)
    return 'Notificação web disparada para daqui 3 segundos.'
  }

  return 'Prévia simulada registrada (navegador sem permissão Notification API).'
}

export async function getPendingReminders() {
  if (isNativeMobile()) {
    try {
      const { notifications } = await LocalNotifications.getPending()
      if (notifications.length > 0) {
        return notifications.map((item) => ({
          id: item.id,
          title: item.title || 'Lembrete de Hidratação',
          body: item.body || '',
          intervalMinutes: item.extra?.intervalMinutes || null,
          scheduledAt: item.schedule?.at || null,
          platform: 'capacitor-native',
        }))
      }
    } catch {
      // fallback para estado salvo localmente
    }
  }

  return readStoredReminders()
}

export async function cancelAllReminders() {
  if (isNativeMobile()) {
    const { notifications } = await LocalNotifications.getPending()
    if (notifications.length > 0) {
      await LocalNotifications.cancel({
        notifications: notifications.map((n) => ({ id: n.id })),
      })
    }
  } else {
    window.clearTimeout(window.__hidroAlertaTimer)
  }
  writeStoredReminders([])
}
