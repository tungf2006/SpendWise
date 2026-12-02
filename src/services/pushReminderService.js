import { supabase } from '@/lib/supabaseClient'
import { getApiBaseUrl } from '@/lib/apiConfig'
import { vietnamToday } from './recurringFallback'

const API_BASE_URL = getApiBaseUrl()
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/

export const DEFAULT_REMINDER_PREFERENCES = Object.freeze({
  enabled: false,
  reminder_time: '20:30',
  timezone: 'Asia/Ho_Chi_Minh',
  tone: 'playful',
  notify_daily_checkin: true,
  notify_budget_alerts: true,
})

export const REMINDER_TONE_OPTIONS = Object.freeze([
  {
    value: 'playful',
    emoji: '🦉',
    label: 'Vui vẻ kiểu Duolingo',
    description: 'Hài hước, gần gũi và nhắc giữ chuỗi siêu cuốn',
  },
  {
    value: 'gentle',
    emoji: '🌿',
    label: 'Nhẹ nhàng',
    description: 'Ấm áp, tinh tế, nhắc gọn trước khi nghỉ ngơi',
  },
  {
    value: 'strict',
    emoji: '📊',
    label: 'Kỷ luật tài chính',
    description: 'Ngắn gọn, tập trung vào mục tiêu ngân sách',
  },
])

function storageKey(userId) {
  return `spendwise:reminder-prefs:${userId || 'guest'}`
}

export function readLocalReminderPrefs(
  userId,
  storage = typeof window !== 'undefined' ? window.localStorage : null
) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { ...DEFAULT_REMINDER_PREFERENCES }
  }
  try {
    const raw = storage.getItem(storageKey(userId))
    if (!raw) return { ...DEFAULT_REMINDER_PREFERENCES }
    const parsed = JSON.parse(raw)
    return {
      enabled: Boolean(parsed.enabled),
      reminder_time: TIME_RE.test(parsed.reminder_time)
        ? parsed.reminder_time
        : DEFAULT_REMINDER_PREFERENCES.reminder_time,
      timezone: parsed.timezone || DEFAULT_REMINDER_PREFERENCES.timezone,
      tone: ['playful', 'gentle', 'strict'].includes(parsed.tone)
        ? parsed.tone
        : DEFAULT_REMINDER_PREFERENCES.tone,
      notify_daily_checkin:
        parsed.notify_daily_checkin === undefined ? true : Boolean(parsed.notify_daily_checkin),
      notify_budget_alerts:
        parsed.notify_budget_alerts === undefined ? true : Boolean(parsed.notify_budget_alerts),
    }
  } catch {
    return { ...DEFAULT_REMINDER_PREFERENCES }
  }
}

export function writeLocalReminderPrefs(
  userId,
  prefs,
  storage = typeof window !== 'undefined' ? window.localStorage : null
) {
  if (!storage || typeof storage.setItem !== 'function') return false
  try {
    storage.setItem(storageKey(userId), JSON.stringify(prefs))
    return true
  } catch {
    return false
  }
}

/**
 * Chuyển VAPID public key dạng URL-safe base64 sang Uint8Array cho PushManager.subscribe().
 */
export function urlBase64ToUint8Array(base64String) {
  const safe = String(base64String || '').trim()
  const padding = '='.repeat((4 - (safe.length % 4)) % 4)
  const base64 = (safe + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

function shiftIsoDate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays))
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`
}

/**
 * Tính chuỗi ngày ghi chép liên tiếp (Logging Streak) phía Client theo lịch Việt Nam (UTC+7).
 */
export function computeLoggingStreak(transactionDates = [], todayStr = vietnamToday()) {
  const uniqueDates = new Set()
  let lastLoggedDate = null

  for (const raw of transactionDates || []) {
    const normalized = typeof raw === 'string' ? raw.slice(0, 10) : ''
    if (!DATE_RE.test(normalized)) continue
    if (normalized > todayStr) continue
    uniqueDates.add(normalized)
    if (!lastLoggedDate || normalized > lastLoggedDate) {
      lastLoggedDate = normalized
    }
  }

  const loggedToday = uniqueDates.has(todayStr)
  let cursor = loggedToday ? todayStr : shiftIsoDate(todayStr, -1)
  let streak = 0

  while (uniqueDates.has(cursor)) {
    streak += 1
    cursor = shiftIsoDate(cursor, -1)
  }

  return { streak, loggedToday, lastLoggedDate }
}

/**
 * Sinh bản xem trước câu nhắc trực tiếp trên UI (đồng bộ với Backend).
 */
export function buildLocalReminderPreview({ tone = 'playful', streak = 0, loggedToday = false } = {}) {
  const safeStreak = Math.max(0, Number(streak) || 0)

  if (loggedToday) {
    const displayStreak = Math.max(1, safeStreak)
    if (tone === 'strict') {
      return {
        title: 'Đã hoàn thành ghi chép hôm nay',
        body: `Duy trì tốt kỷ luật tài chính với chuỗi ${displayStreak} ngày liên tiếp.`,
        url: '/',
      }
    }
    if (tone === 'gentle') {
      return {
        title: 'Tuyệt vời, hôm nay đã chốt sổ!',
        body: `Bạn đang giữ chuỗi ${displayStreak} ngày ghi chép đều đặn. Chúc bạn một buổi tối thư thái.`,
        url: '/',
      }
    }
    return {
      title: '🔥 Giữ chuỗi cực cháy luôn!',
      body: `Hôm nay bạn đã chốt sổ và đạt chuỗi ${displayStreak} ngày liên tiếp. Con cú SpendWise tự hào về bạn!`,
      url: '/',
    }
  }

  if (tone === 'strict') {
    return {
      title: 'Chưa ghi nhận giao dịch hôm nay',
      body:
        safeStreak > 0
          ? `Chuỗi ${safeStreak} ngày sẽ bị đặt lại về 0 vào nửa đêm. Dành 15 giây cập nhật sổ chi tiêu.`
          : 'Đừng bỏ trống sổ chi tiêu hôm nay. Cập nhật giao dịch để chỉ số Safe-to-spend luôn chính xác.',
      url: '/#quick-entry',
    }
  }

  if (tone === 'gentle') {
    return {
      title: 'Dành 10 giây chốt sổ hôm nay nhé',
      body:
        safeStreak > 0
          ? `Bạn đang có chuỗi ${safeStreak} ngày ghi chép rất đều. Ghi nhanh khoản thu chi hôm nay trước khi nghỉ ngơi nha.`
          : 'Hôm nay có khoản chi nhỏ nào không? Gõ một câu tự nhiên trên SpendWise là xong ngay.',
      url: '/#quick-entry',
    }
  }

  if (safeStreak >= 3) {
    return {
      title: `🦉 Đừng để đứt chuỗi ${safeStreak} ngày nha!`,
      body: 'Ví tiền hôm nay im ắng quá! Gõ nhanh 1 dòng kiểu "cafe 35k" để cứu chuỗi ghi chép trước nửa đêm nào.',
      url: '/#quick-entry',
    }
  }

  if (safeStreak > 0) {
    return {
      title: '🦉 Cú SpendWise ghé nhắc nhẹ nè!',
      body: `Chuỗi ${safeStreak} ngày đang đợi bạn chốt sổ hôm nay đó. Mất đúng 10 giây thôi!`,
      url: '/#quick-entry',
    }
  }

  return {
    title: '🦉 Hôm nay tiêu gì chưa khai báo nè?',
    body: 'Mở SpendWise gõ nhanh 1 câu kiểu "trà sữa 40k momo" để khởi động chuỗi ghi chép đầu tiên nha!',
    url: '/#quick-entry',
  }
}

export function getNotificationSupportState(win = typeof window !== 'undefined' ? window : null) {
  if (!win) {
    return {
      notificationSupported: false,
      pushSupported: false,
      permission: 'unsupported',
    }
  }

  const notificationSupported = 'Notification' in win
  const pushSupported =
    notificationSupported &&
    'serviceWorker' in win.navigator &&
    'PushManager' in win

  return {
    notificationSupported,
    pushSupported,
    permission: notificationSupported ? win.Notification.permission : 'unsupported',
  }
}

async function getAuthHeaders() {
  const { data } = await supabase.auth.getSession()
  const token = data?.session?.access_token
  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Tính chuỗi Streak trực tiếp từ bảng transactions trên Supabase (90 ngày gần nhất).
 */
export async function getLoggingStreak(userId) {
  if (!userId) return { streak: 0, loggedToday: false, lastLoggedDate: null }
  const today = vietnamToday()
  const fromDate = shiftIsoDate(today, -90)

  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('transaction_date')
      .eq('user_id', userId)
      .gte('transaction_date', fromDate)
      .lte('transaction_date', today)
      .limit(1000)

    if (error) {
      return { streak: 0, loggedToday: false, lastLoggedDate: null }
    }

    return computeLoggingStreak(
      (data || []).map((row) => row.transaction_date),
      today
    )
  } catch {
    return { streak: 0, loggedToday: false, lastLoggedDate: null }
  }
}

/**
 * Tải cấu hình nhắc nhở (ưu tiên Backend API / Supabase, fallback mượt sang localStorage nếu offline).
 */
export async function loadReminderSettings(userId) {
  const localPrefs = readLocalReminderPrefs(userId)
  try {
    const headers = await getAuthHeaders()
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/push/preferences`, {
      method: 'GET',
      headers,
    })

    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const body = await res.json()
    if (body?.success && body?.preferences) {
      writeLocalReminderPrefs(userId, body.preferences)
      return {
        preferences: body.preferences,
        streak: body.streak || (await getLoggingStreak(userId)),
        vapidConfigured: Boolean(body.vapidConfigured),
        subscriptionCount: Number(body.subscriptionCount || 0),
        source: 'server',
      }
    }
  } catch {
    // Fallback an toàn khi Backend chưa chạy hoặc chưa migrate bảng
  }

  const streak = await getLoggingStreak(userId)
  return {
    preferences: localPrefs,
    streak,
    vapidConfigured: false,
    subscriptionCount: 0,
    source: 'local',
  }
}

/**
 * Lưu cấu hình nhắc nhở hằng ngày vào cả localStorage và Backend.
 */
export async function saveReminderSettings(userId, prefs) {
  const normalized = {
    enabled: Boolean(prefs.enabled),
    reminder_time: TIME_RE.test(prefs.reminder_time)
      ? prefs.reminder_time
      : DEFAULT_REMINDER_PREFERENCES.reminder_time,
    timezone: prefs.timezone || 'Asia/Ho_Chi_Minh',
    tone: ['playful', 'gentle', 'strict'].includes(prefs.tone) ? prefs.tone : 'playful',
    notify_daily_checkin: Boolean(prefs.notify_daily_checkin),
    notify_budget_alerts: Boolean(prefs.notify_budget_alerts),
  }

  writeLocalReminderPrefs(userId, normalized)

  try {
    const headers = await getAuthHeaders()
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/push/preferences`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(normalized),
    })

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}))
      const isTechnicalNotFound = res.status === 404 || errBody?.code === 'NOT_FOUND'
      return {
        ok: true,
        synced: false,
        preferences: normalized,
        warning: isTechnicalNotFound
          ? 'Đã lưu trên thiết bị này, nhưng máy chủ nhắc lịch cần được khởi động lại để đồng bộ.'
          : errBody?.message || 'Đã lưu trên thiết bị này (chưa đồng bộ được máy chủ).',
      }
    }

    const body = await res.json()
    return {
      ok: true,
      synced: true,
      preferences: body?.preferences || normalized,
    }
  } catch {
    return {
      ok: true,
      synced: false,
      preferences: normalized,
      warning: 'Đã lưu cấu hình trên thiết bị này (máy chủ nhắc lịch đang ngoại tuyến).',
    }
  }
}

/**
 * Xin quyền thông báo & đăng ký Web Push Subscription cho thiết bị hiện tại.
 */
export async function enableDevicePushSubscription() {
  const support = getNotificationSupportState()
  if (!support.notificationSupported) {
    return {
      ok: false,
      mode: 'unsupported',
      message: 'Trình duyệt hiện tại chưa hỗ trợ thông báo đẩy. Trên iPhone/iPad, hãy cài SpendWise ra Màn hình chính trước.',
    }
  }

  let permission = support.permission
  if (permission === 'default') {
    permission = await window.Notification.requestPermission()
  }

  if (permission !== 'granted') {
    return {
      ok: false,
      mode: 'denied',
      permission,
      message: 'Bạn đã từ chối quyền thông báo. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ để cho phép lại.',
    }
  }

  if (!support.pushSupported) {
    return {
      ok: true,
      mode: 'local-only',
      permission,
      message: 'Đã bật quyền thông báo trình duyệt trên thiết bị này.',
    }
  }

  try {
    const keyRes = await fetchWithTimeout(`${API_BASE_URL}/api/push/vapid-public-key`, {
      method: 'GET',
    })
    const keyBody = keyRes.ok ? await keyRes.json() : null
    if (!keyBody?.configured || !keyBody?.publicKey) {
      return {
        ok: true,
        mode: 'local-only',
        permission,
        message: 'Đã cấp quyền thông báo trình duyệt (máy chủ chưa bật khóa VAPID nên tạm dùng chế độ cục bộ).',
      }
    }

    let registration = await navigator.serviceWorker.getRegistration('/sw.js')
    if (!registration) {
      registration = await navigator.serviceWorker.register('/sw.js')
    }
    await navigator.serviceWorker.ready

    let subscription = await registration.pushManager.getSubscription()
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyBody.publicKey),
      })
    }

    const headers = await getAuthHeaders()
    const subRes = await fetchWithTimeout(`${API_BASE_URL}/api/push/subscribe`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        userAgent: navigator.userAgent,
      }),
    })

    if (!subRes.ok) {
      return {
        ok: true,
        mode: 'local-only',
        permission,
        message: 'Đã bật quyền thông báo trên máy (lưu đăng ký đẩy lên máy chủ chưa hoàn tất).',
      }
    }

    return {
      ok: true,
      mode: 'web-push',
      permission,
      message: 'Đã bật Web Push thành công! Kể cả khi đóng tab, SpendWise vẫn có thể nhắc bạn đúng giờ.',
    }
  } catch {
    return {
      ok: true,
      mode: 'local-only',
      permission,
      message: 'Đã cấp quyền thông báo trên thiết bị này (đang hoạt động ở chế độ thông báo cục bộ).',
    }
  }
}

/**
 * Hủy đăng ký Web Push cho thiết bị hiện tại.
 */
export async function disableDevicePushSubscription() {
  let endpoint = null
  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration('/sw.js')
      const existing = await registration?.pushManager?.getSubscription()
      if (existing) {
        endpoint = existing.endpoint
        await existing.unsubscribe()
      }
    }
  } catch {
    // ignore unsubscribe errors
  }

  try {
    const headers = await getAuthHeaders()
    await fetchWithTimeout(`${API_BASE_URL}/api/push/subscribe`, {
      method: 'DELETE',
      headers,
      body: JSON.stringify(endpoint ? { endpoint } : {}),
    })
  } catch {
    // ignore network errors on cleanup
  }

  return { ok: true }
}

async function showBrowserNotification(payload) {
  const support = getNotificationSupportState()
  if (!support.notificationSupported) return false

  let permission = support.permission
  if (permission === 'default') {
    permission = await window.Notification.requestPermission()
  }
  if (permission !== 'granted') return false

  const options = {
    body: payload.body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: payload.tag || 'spendwise-test-reminder',
    data: { url: payload.url || '/#quick-entry' },
  }

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration('/sw.js')
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(payload.title, options)
        return true
      }
    }
  } catch {
    // fallback to window.Notification
  }

  try {
    new window.Notification(payload.title, options)
    return true
  } catch {
    return false
  }
}

/**
 * Gửi ngay thông báo thử nghiệm (ưu tiên Web Push qua Backend, fallback hiển thị ngay trên thiết bị).
 */
export async function sendTestReminderNotification({
  tone = 'playful',
  streak = 0,
  loggedToday = false,
} = {}) {
  const fallbackPayload = buildLocalReminderPreview({ tone, streak, loggedToday })

  try {
    const headers = await getAuthHeaders()
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/push/test`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ tone }),
    })

    if (res.ok) {
      const body = await res.json()
      const payload = body?.payload || fallbackPayload
      if (body?.delivered > 0) {
        return {
          ok: true,
          mode: 'web-push',
          payload,
          message: `Đã gửi Web Push thật tới ${body.delivered} thiết bị đã đăng ký!`,
        }
      }

      const shown = await showBrowserNotification(payload)
      if (shown) {
        return {
          ok: true,
          mode: 'local',
          payload,
          message: 'Đã bắn thông báo thử nghiệm ngay trên thiết bị này!',
        }
      }

      return {
        ok: false,
        mode: 'permission-needed',
        payload,
        message: 'Hãy bật công tắc cho phép thông báo trình duyệt để xem thông báo đẩy hiện lên màn hình.',
      }
    }
  } catch {
    // Backend offline -> fallback hiển thị trực tiếp
  }

  const shown = await showBrowserNotification(fallbackPayload)
  if (shown) {
    return {
      ok: true,
      mode: 'local',
      payload: fallbackPayload,
      message: 'Đã bắn thông báo thử nghiệm ngay trên thiết bị này!',
    }
  }

  return {
    ok: false,
    mode: 'permission-needed',
    payload: fallbackPayload,
    message: 'Trình duyệt chưa cấp quyền thông báo. Vui lòng bật quyền thông báo để thử ngay.',
  }
}
