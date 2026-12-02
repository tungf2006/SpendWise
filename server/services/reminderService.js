import * as webpush from 'web-push'
import { getSupabaseConfig } from '../lib/env.js'
import { getSupabaseAdminClient } from '../lib/supabaseAdmin.js'

export const REMINDER_TONES = Object.freeze(['playful', 'gentle', 'strict'])
export const REMINDER_TIME_RE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export const DEFAULT_REMINDER_PREFERENCES = Object.freeze({
  enabled: false,
  reminder_time: '20:30',
  timezone: 'Asia/Ho_Chi_Minh',
  tone: 'playful',
  notify_daily_checkin: true,
  notify_budget_alerts: true,
})

/**
 * Lấy ngày và giờ hiện tại theo múi giờ Việt Nam (Asia/Ho_Chi_Minh, UTC+7).
 */
export function getVietnamNowParts(now = new Date(), timeZone = 'Asia/Ho_Chi_Minh') {
  const safeDate = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date()
  let formatter
  try {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  } catch {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  }

  const parts = Object.fromEntries(
    formatter.formatToParts(safeDate).map((part) => [part.type, part.value])
  )
  const hour = parts.hour === '24' ? '00' : parts.hour
  const year = Number(parts.year)
  const month = Number(parts.month)

  return {
    dateStr: `${parts.year}-${parts.month}-${parts.day}`,
    timeStr: `${hour}:${parts.minute}`,
    year,
    month,
  }
}

function shiftIsoDate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays))
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`
}

/**
 * Tính chuỗi ngày ghi chép liên tiếp (Logging Streak) theo múi giờ Việt Nam.
 */
export function calculateLoggingStreak(transactionDates = [], todayStr = getVietnamNowParts().dateStr) {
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

  return {
    streak,
    loggedToday,
    lastLoggedDate,
  }
}

/**
 * Sinh nội dung thông báo đẩy cá nhân hóa theo phong cách nhắc (Duolingo playful / gentle / strict).
 */
export function buildReminderCopy({
  tone = 'playful',
  streak = 0,
  loggedToday = false,
  budgetAlert = null,
} = {}) {
  const safeTone = REMINDER_TONES.includes(tone) ? tone : 'playful'
  const safeStreak = Math.max(0, Number(streak) || 0)

  if (budgetAlert && Number(budgetAlert.percent) >= 80 && (budgetAlert.percent >= 100 || loggedToday)) {
    const pct = Math.round(Number(budgetAlert.percent))
    const categoryName = budgetAlert.categoryName || 'một danh mục'

    if (safeTone === 'strict') {
      return {
        title: pct >= 100 ? 'Cảnh báo vượt ngân sách' : 'Cảnh báo sắp chạm trần ngân sách',
        body: `Danh mục "${categoryName}" đã tiêu ${pct}% hạn mức tháng. Kiểm tra ngay để giữ kỷ luật chi tiêu.`,
        url: '/budgets',
        tag: `spendwise-budget-${pct >= 100 ? 'exceeded' : 'warning'}`,
      }
    }

    if (safeTone === 'gentle') {
      return {
        title: pct >= 100 ? 'Nhắc nhẹ về ngân sách tháng' : 'Ngân sách sắp chạm ngưỡng',
        body: `Mục "${categoryName}" đã dùng ${pct}% hạn mức rồi. Bạn xem lại chi tiêu hôm nay nhé.`,
        url: '/budgets',
        tag: `spendwise-budget-${pct >= 100 ? 'exceeded' : 'warning'}`,
      }
    }

    return {
      title: pct >= 100 ? '🦉 Cú SpendWise báo động đỏ!' : '🦉 Phanh nhẹ tay lại nha!',
      body: `Mục "${categoryName}" đã cán mốc ${pct}% ngân sách tháng rồi đó. Vào xem ví kẻo cuối tháng ăn mì gói!`,
      url: '/budgets',
      tag: `spendwise-budget-${pct >= 100 ? 'exceeded' : 'warning'}`,
    }
  }

  if (loggedToday) {
    const displayStreak = Math.max(1, safeStreak)
    if (safeTone === 'strict') {
      return {
        title: 'Đã hoàn thành ghi chép hôm nay',
        body: `Duy trì tốt kỷ luật tài chính với chuỗi ${displayStreak} ngày liên tiếp.`,
        url: '/',
        tag: 'spendwise-daily-checkin',
      }
    }
    if (safeTone === 'gentle') {
      return {
        title: 'Tuyệt vời, hôm nay đã chốt sổ!',
        body: `Bạn đang giữ chuỗi ${displayStreak} ngày ghi chép đều đặn. Chúc bạn một buổi tối thư thái.`,
        url: '/',
        tag: 'spendwise-daily-checkin',
      }
    }
    return {
      title: '🔥 Giữ chuỗi cực cháy luôn!',
      body: `Hôm nay bạn đã chốt sổ và đạt chuỗi ${displayStreak} ngày liên tiếp. Con cú SpendWise tự hào về bạn!`,
      url: '/',
      tag: 'spendwise-daily-checkin',
    }
  }

  if (safeTone === 'strict') {
    return {
      title: 'Chưa ghi nhận giao dịch hôm nay',
      body:
        safeStreak > 0
          ? `Chuỗi ${safeStreak} ngày sẽ bị đặt lại về 0 vào nửa đêm. Dành 15 giây cập nhật sổ chi tiêu.`
          : 'Đừng bỏ trống sổ chi tiêu hôm nay. Cập nhật giao dịch để chỉ số Safe-to-spend luôn chính xác.',
      url: '/#quick-entry',
      tag: 'spendwise-daily-checkin',
    }
  }

  if (safeTone === 'gentle') {
    return {
      title: 'Dành 10 giây chốt sổ hôm nay nhé',
      body:
        safeStreak > 0
          ? `Bạn đang có chuỗi ${safeStreak} ngày ghi chép rất đều. Ghi nhanh khoản thu chi hôm nay trước khi nghỉ ngơi nha.`
          : 'Hôm nay có khoản chi nhỏ nào không? Gõ một câu tự nhiên trên SpendWise là xong ngay.',
      url: '/#quick-entry',
      tag: 'spendwise-daily-checkin',
    }
  }

  // Default: playful (Duolingo style)
  if (safeStreak >= 3) {
    return {
      title: `🦉 Đừng để đứt chuỗi ${safeStreak} ngày nha!`,
      body: 'Ví tiền hôm nay im ắng quá! Gõ nhanh 1 dòng kiểu "cafe 35k" để cứu chuỗi ghi chép trước nửa đêm nào.',
      url: '/#quick-entry',
      tag: 'spendwise-daily-checkin',
    }
  }

  if (safeStreak > 0) {
    return {
      title: '🦉 Cú SpendWise ghé nhắc nhẹ nè!',
      body: `Chuỗi ${safeStreak} ngày đang đợi bạn chốt sổ hôm nay đó. Mất đúng 10 giây thôi!`,
      url: '/#quick-entry',
      tag: 'spendwise-daily-checkin',
    }
  }

  return {
    title: '🦉 Hôm nay tiêu gì chưa khai báo nè?',
    body: 'Mở SpendWise gõ nhanh 1 câu kiểu "trà sữa 40k momo" để khởi động chuỗi ghi chép đầu tiên nha!',
    url: '/#quick-entry',
    tag: 'spendwise-daily-checkin',
  }
}

export function getVapidConfig() {
  const publicKey = (process.env.VAPID_PUBLIC_KEY || '').trim()
  const privateKey = (process.env.VAPID_PRIVATE_KEY || '').trim()
  const subject = (process.env.VAPID_SUBJECT || 'mailto:support@spendwise.vn').trim()

  const isPlaceholder = (val) => !val || /^(your_|<|changeme|placeholder)/i.test(val)
  const configured = !isPlaceholder(publicKey) && !isPlaceholder(privateKey)

  return {
    configured,
    publicKey: configured ? publicKey : '',
    privateKey: configured ? privateKey : '',
    subject,
  }
}

export async function sendWebPushNotification(subscription, payload, pushLib = webpush) {
  const vapid = getVapidConfig()
  if (!vapid.configured) {
    return { ok: false, statusCode: 0, expired: false, error: 'VAPID chưa được cấu hình trên máy chủ.' }
  }

  pushLib.setVapidDetails(vapid.subject, vapid.publicKey, vapid.privateKey)

  const pushSub = {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.p256dh,
      auth: subscription.auth,
    },
  }

  try {
    await pushLib.sendNotification(pushSub, JSON.stringify(payload), { TTL: 3600 })
    return { ok: true, statusCode: 201, expired: false }
  } catch (err) {
    const statusCode = Number(err?.statusCode || 0)
    return {
      ok: false,
      statusCode,
      expired: statusCode === 404 || statusCode === 410,
      error: err?.message || 'Gửi Web Push thất bại.',
    }
  }
}

/**
 * Tìm cảnh báo ngân sách nghiêm trọng nhất (>= 80%) của user trong tháng hiện tại (UTC+7).
 */
export async function findTopBudgetAlert(client, userId, nowParts = getVietnamNowParts()) {
  const { year, month } = nowParts
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

  const { data: budgets, error: bErr } = await client
    .from('budgets')
    .select('id, category_id, amount_limit, category:categories(name)')
    .eq('user_id', userId)
    .eq('month', month)
    .eq('year', year)

  if (bErr || !budgets?.length) return null

  const { data: txns, error: tErr } = await client
    .from('transactions')
    .select('category_id, amount')
    .eq('user_id', userId)
    .eq('type', 'expense')
    .gte('transaction_date', startDate)
    .lte('transaction_date', endDate)

  if (tErr) return null

  const totals = new Map()
  for (const tx of txns || []) {
    totals.set(tx.category_id, (totals.get(tx.category_id) || 0) + Number(tx.amount || 0))
  }

  let topAlert = null
  for (const budget of budgets) {
    const limit = Number(budget.amount_limit || 0)
    if (!Number.isFinite(limit) || limit <= 0) continue
    const spent = totals.get(budget.category_id) || 0
    const percent = (spent / limit) * 100
    if (percent >= 80 && (!topAlert || percent > topAlert.percent)) {
      topAlert = {
        categoryName: budget.category?.name || 'Danh mục chi tiêu',
        spent,
        limit,
        percent,
      }
    }
  }

  return topAlert
}

/**
 * Lấy chuỗi Streak ghi chép của user trong 90 ngày gần nhất.
 */
export async function fetchUserLoggingStreak(client, userId, nowParts = getVietnamNowParts()) {
  const fromDate = shiftIsoDate(nowParts.dateStr, -90)
  const { data, error } = await client
    .from('transactions')
    .select('transaction_date')
    .eq('user_id', userId)
    .gte('transaction_date', fromDate)
    .lte('transaction_date', nowParts.dateStr)
    .limit(1000)

  if (error) {
    return { streak: 0, loggedToday: false, lastLoggedDate: null }
  }

  return calculateLoggingStreak(
    (data || []).map((row) => row.transaction_date),
    nowParts.dateStr
  )
}

/**
 * Gửi thông báo đẩy tới tất cả thiết bị đang bật của một user, tự dọn subscription hết hạn.
 */
export async function dispatchPushToSubscriptions(client, subscriptions, payload, pushLib = webpush) {
  let delivered = 0
  let failed = 0

  for (const sub of subscriptions || []) {
    const res = await sendWebPushNotification(sub, payload, pushLib)
    if (res.ok) {
      delivered += 1
      await client
        .from('push_subscriptions')
        .update({ last_sent_at: new Date().toISOString() })
        .eq('id', sub.id)
    } else {
      failed += 1
      if (res.expired) {
        await client
          .from('push_subscriptions')
          .update({ is_active: false })
          .eq('id', sub.id)
      }
    }
  }

  return { delivered, failed }
}

/**
 * Chạy một lượt quét lịch nhắc hằng ngày (gọi bởi Cron mỗi phút).
 */
export async function runDueDailyReminders(now = new Date(), pushLib = webpush) {
  const vapid = getVapidConfig()
  if (!vapid.configured) return { skipped: true, reason: 'VAPID_NOT_CONFIGURED', sentUsers: 0 }

  let admin
  try {
    admin = getSupabaseAdminClient()
  } catch {
    return { skipped: true, reason: 'ADMIN_CLIENT_UNAVAILABLE', sentUsers: 0 }
  }

  const nowParts = getVietnamNowParts(now)
  const { data: duePrefs, error } = await admin
    .from('reminder_preferences')
    .select('*')
    .eq('enabled', true)
    .lte('reminder_time', nowParts.timeStr)

  if (error || !duePrefs?.length) {
    return { skipped: false, sentUsers: 0 }
  }

  let sentUsers = 0

  for (const pref of duePrefs) {
    if (pref.last_daily_sent_date === nowParts.dateStr) continue

    const { data: subs } = await admin
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('user_id', pref.user_id)
      .eq('is_active', true)

    if (!subs?.length) continue

    const streakInfo = await fetchUserLoggingStreak(admin, pref.user_id, nowParts)
    const budgetAlert = pref.notify_budget_alerts
      ? await findTopBudgetAlert(admin, pref.user_id, nowParts)
      : null

    const shouldSendDaily = pref.notify_daily_checkin && !streakInfo.loggedToday
    const shouldSendBudget = pref.notify_budget_alerts && Boolean(budgetAlert)

    if (!shouldSendDaily && !shouldSendBudget) continue

    const payload = buildReminderCopy({
      tone: pref.tone,
      streak: streakInfo.streak,
      loggedToday: streakInfo.loggedToday,
      budgetAlert: shouldSendBudget ? budgetAlert : null,
    })

    const { delivered } = await dispatchPushToSubscriptions(admin, subs, payload, pushLib)
    if (delivered > 0) {
      sentUsers += 1
      await admin
        .from('reminder_preferences')
        .update({ last_daily_sent_date: nowParts.dateStr })
        .eq('user_id', pref.user_id)
    }
  }

  return { skipped: false, sentUsers }
}

/**
 * Khởi động bộ lập lịch nhắc hằng ngày (mỗi 60 giây).
 */
export function startDailyReminderScheduler({ intervalMs = 60_000 } = {}) {
  if (process.env.NODE_ENV === 'test') return () => {}

  const vapid = getVapidConfig()
  if (!vapid.configured) {
    console.warn('[SpendWise Push] VAPID chưa cấu hình — bộ nhắc lịch Web Push nền đang tạm nghỉ.')
    return () => {}
  }

  const { serviceRoleKey } = getSupabaseConfig()
  if (!serviceRoleKey) {
    console.warn('[SpendWise Push] Thiếu SUPABASE_SERVICE_ROLE_KEY — Web Push thủ công vẫn chạy bình thường, nhưng cron nhắc nền 20:30 đang tạm nghỉ.')
    return () => {}
  }

  let running = false
  const tick = async () => {
    if (running) return
    running = true
    try {
      const result = await runDueDailyReminders(new Date())
      if (result.sentUsers > 0) {
        console.log(`[SpendWise Push] Đã gửi nhắc nhở hằng ngày tới ${result.sentUsers} người dùng.`)
      }
    } catch (err) {
      console.error('[SpendWise Push Scheduler Error]:', err?.message || err)
    } finally {
      running = false
    }
  }

  const timer = setInterval(tick, intervalMs)
  if (typeof timer.unref === 'function') {
    timer.unref()
  }

  console.log('🦉 SpendWise Daily Reminder Scheduler (Duolingo-style Web Push) is active.')
  return () => clearInterval(timer)
}
