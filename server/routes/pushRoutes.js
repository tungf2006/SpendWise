import crypto from 'node:crypto'
import express from 'express'
import rateLimit from 'express-rate-limit'
import { requireAuth } from '../middleware/authMiddleware.js'
import {
  DEFAULT_REMINDER_PREFERENCES,
  REMINDER_TIME_RE,
  REMINDER_TONES,
  buildReminderCopy,
  dispatchPushToSubscriptions,
  fetchUserLoggingStreak,
  findTopBudgetAlert,
  getVapidConfig,
  getVietnamNowParts,
  runDueDailyReminders,
} from '../services/reminderService.js'

const router = express.Router()

const pushTestLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `push-test:${req.user?.id || 'anon'}`,
  message: {
    success: false,
    code: 'PUSH_TEST_RATE_LIMITED',
    message: 'Bạn đã gửi thử thông báo quá nhiều lần trong 1 phút. Vui lòng thử lại sau ít giây.',
  },
})

function isValidHttpsEndpoint(endpoint) {
  if (typeof endpoint !== 'string' || endpoint.length > 2048) return false
  try {
    const parsed = new URL(endpoint)
    return parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * GET /api/push/vapid-public-key
 * Trả public key VAPID (công khai an toàn) để trình duyệt đăng ký PushManager.
 */
router.get('/vapid-public-key', (_req, res) => {
  const vapid = getVapidConfig()
  return res.status(200).json({
    success: true,
    configured: vapid.configured,
    publicKey: vapid.publicKey,
  })
})

/**
 * GET /api/push/preferences
 * Lấy cấu hình nhắc nhở, số thiết bị đã đăng ký và chuỗi Streak hiện tại của user.
 */
router.get('/preferences', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id
    const vapid = getVapidConfig()

    const [prefRes, subRes, streakInfo] = await Promise.all([
      req.supabase
        .from('reminder_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle(),
      req.supabase
        .from('push_subscriptions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_active', true),
      fetchUserLoggingStreak(req.supabase, userId),
    ])

    if (prefRes.error) {
      const code = prefRes.error.code || ''
      if (code === '42P01' || code === 'PGRST205') {
        return res.status(200).json({
          success: true,
          tablesReady: false,
          vapidConfigured: vapid.configured,
          subscriptionCount: 0,
          preferences: { ...DEFAULT_REMINDER_PREFERENCES },
          streak: streakInfo,
        })
      }
      return res.status(500).json({
        success: false,
        message: 'Không thể tải cấu hình nhắc nhở.',
      })
    }

    const preferences = prefRes.data
      ? {
          enabled: Boolean(prefRes.data.enabled),
          reminder_time: prefRes.data.reminder_time || DEFAULT_REMINDER_PREFERENCES.reminder_time,
          timezone: prefRes.data.timezone || DEFAULT_REMINDER_PREFERENCES.timezone,
          tone: prefRes.data.tone || DEFAULT_REMINDER_PREFERENCES.tone,
          notify_daily_checkin: Boolean(prefRes.data.notify_daily_checkin),
          notify_budget_alerts: Boolean(prefRes.data.notify_budget_alerts),
        }
      : { ...DEFAULT_REMINDER_PREFERENCES }

    return res.status(200).json({
      success: true,
      vapidConfigured: vapid.configured,
      subscriptionCount: Number(subRes.count || 0),
      preferences,
      streak: streakInfo,
    })
  } catch (err) {
    console.error('[API /api/push/preferences GET Error]:', err?.message || err)
    return res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống khi tải cấu hình thông báo.',
    })
  }
})

/**
 * PUT /api/push/preferences
 * Lưu cấu hình nhắc nhở hằng ngày cho user hiện tại.
 */
router.put('/preferences', requireAuth, async (req, res) => {
  const {
    enabled = false,
    reminder_time = DEFAULT_REMINDER_PREFERENCES.reminder_time,
    timezone = DEFAULT_REMINDER_PREFERENCES.timezone,
    tone = DEFAULT_REMINDER_PREFERENCES.tone,
    notify_daily_checkin = true,
    notify_budget_alerts = true,
  } = req.body || {}

  if (typeof reminder_time !== 'string' || !REMINDER_TIME_RE.test(reminder_time)) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_REMINDER_TIME',
      message: 'Giờ nhắc nhở không hợp lệ (cần định dạng HH:MM, ví dụ 20:30).',
    })
  }

  if (!REMINDER_TONES.includes(tone)) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_TONE',
      message: 'Phong cách nhắc nhở không hợp lệ.',
    })
  }

  try {
    const payload = {
      user_id: req.user.id,
      enabled: Boolean(enabled),
      reminder_time,
      timezone: typeof timezone === 'string' && timezone.trim() ? timezone.trim().slice(0, 64) : 'Asia/Ho_Chi_Minh',
      tone,
      notify_daily_checkin: Boolean(notify_daily_checkin),
      notify_budget_alerts: Boolean(notify_budget_alerts),
    }

    const { data, error } = await req.supabase
      .from('reminder_preferences')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .single()

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Không thể lưu cấu hình nhắc nhở.',
      })
    }

    return res.status(200).json({
      success: true,
      preferences: data,
    })
  } catch (err) {
    console.error('[API /api/push/preferences PUT Error]:', err?.message || err)
    return res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống khi lưu cấu hình thông báo.',
    })
  }
})

/**
 * POST /api/push/subscribe
 * Lưu Web Push Subscription (endpoint, p256dh, auth) của thiết bị hiện tại.
 */
router.post('/subscribe', requireAuth, async (req, res) => {
  const { subscription, userAgent } = req.body || {}
  const endpoint = subscription?.endpoint
  const p256dh = subscription?.keys?.p256dh
  const auth = subscription?.keys?.auth

  if (!isValidHttpsEndpoint(endpoint) || typeof p256dh !== 'string' || !p256dh || typeof auth !== 'string' || !auth) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_SUBSCRIPTION',
      message: 'Dữ liệu đăng ký Web Push không hợp lệ (thiếu endpoint HTTPS hoặc khóa mã hóa).',
    })
  }

  try {
    const { data, error } = await req.supabase
      .from('push_subscriptions')
      .upsert(
        {
          user_id: req.user.id,
          endpoint,
          p256dh,
          auth,
          user_agent: typeof userAgent === 'string' ? userAgent.slice(0, 300) : null,
          is_active: true,
        },
        { onConflict: 'endpoint' }
      )
      .select('id, endpoint, is_active')
      .single()

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Không thể lưu đăng ký thông báo cho thiết bị này.',
      })
    }

    return res.status(201).json({
      success: true,
      subscription: data,
    })
  } catch (err) {
    console.error('[API /api/push/subscribe Error]:', err?.message || err)
    return res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống khi đăng ký thông báo đẩy.',
    })
  }
})

/**
 * DELETE /api/push/subscribe
 * Hủy đăng ký Web Push cho thiết bị hiện tại (hoặc tất cả thiết bị của user).
 */
router.delete('/subscribe', requireAuth, async (req, res) => {
  const endpoint = req.body?.endpoint
  try {
    let query = req.supabase.from('push_subscriptions').delete().eq('user_id', req.user.id)
    if (typeof endpoint === 'string' && endpoint.trim()) {
      query = query.eq('endpoint', endpoint.trim())
    }
    const { error } = await query
    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Không thể hủy đăng ký thông báo.',
      })
    }

    return res.status(200).json({ success: true })
  } catch (err) {
    console.error('[API /api/push/subscribe DELETE Error]:', err?.message || err)
    return res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống khi hủy đăng ký thông báo.',
    })
  }
})

/**
 * POST /api/push/test
 * Gửi ngay thông báo đẩy cá nhân hóa dựa trên Streak & Ngân sách thật (phục vụ kiểm thử & demo bảo vệ).
 */
router.post('/test', requireAuth, pushTestLimiter, async (req, res) => {
  try {
    const userId = req.user.id
    const requestedTone = req.body?.tone
    const nowParts = getVietnamNowParts()

    const [prefRes, subRes, streakInfo, budgetAlert] = await Promise.all([
      req.supabase
        .from('reminder_preferences')
        .select('tone, notify_budget_alerts')
        .eq('user_id', userId)
        .maybeSingle(),
      req.supabase
        .from('push_subscriptions')
        .select('id, endpoint, p256dh, auth')
        .eq('user_id', userId)
        .eq('is_active', true),
      fetchUserLoggingStreak(req.supabase, userId, nowParts),
      findTopBudgetAlert(req.supabase, userId, nowParts),
    ])

    const tone = REMINDER_TONES.includes(requestedTone)
      ? requestedTone
      : prefRes.data?.tone || DEFAULT_REMINDER_PREFERENCES.tone

    const payload = buildReminderCopy({
      tone,
      streak: streakInfo.streak,
      loggedToday: streakInfo.loggedToday,
      budgetAlert: prefRes.data?.notify_budget_alerts !== false ? budgetAlert : null,
    })

    const vapid = getVapidConfig()
    const subscriptions = subRes.data || []

    if (!vapid.configured || subscriptions.length === 0) {
      return res.status(200).json({
        success: true,
        vapidConfigured: vapid.configured,
        delivered: 0,
        failed: 0,
        fallbackLocal: true,
        payload,
      })
    }

    const { delivered, failed } = await dispatchPushToSubscriptions(
      req.supabase,
      subscriptions,
      payload
    )

    return res.status(200).json({
      success: true,
      vapidConfigured: true,
      delivered,
      failed,
      fallbackLocal: delivered === 0,
      payload,
    })
  } catch (err) {
    console.error('[API /api/push/test Error]:', err?.message || err)
    return res.status(500).json({
      success: false,
      message: 'Không thể gửi thông báo thử nghiệm lúc này.',
    })
  }
})

function isAuthorizedCronRequest(req) {
  const expected = String(process.env.CRON_SECRET || '').trim()
  if (!expected) return { configured: false, authorized: false }

  const authHeader = String(req.headers.authorization || '').trim()
  const expectedHeader = `Bearer ${expected}`
  const actualBuf = Buffer.from(authHeader)
  const expectedBuf = Buffer.from(expectedHeader)

  if (actualBuf.length !== expectedBuf.length) {
    return { configured: true, authorized: false }
  }

  return {
    configured: true,
    authorized: crypto.timingSafeEqual(actualBuf, expectedBuf),
  }
}

async function handleCronDispatch(req, res) {
  const check = isAuthorizedCronRequest(req)
  if (!check.configured) {
    return res.status(503).json({
      success: false,
      code: 'CRON_SECRET_MISSING',
      message: 'Máy chủ chưa cấu hình biến môi trường CRON_SECRET.',
    })
  }

  if (!check.authorized) {
    return res.status(401).json({
      success: false,
      code: 'UNAUTHORIZED_CRON',
      message: 'Không có quyền kích hoạt lịch nhắc nhở nền.',
    })
  }

  try {
    const result = await runDueDailyReminders(new Date())
    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (err) {
    console.error('[API /api/push/cron Error]:', err?.message || err)
    return res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống khi chạy lịch nhắc nhở hằng ngày.',
    })
  }
}

/**
 * GET & POST /api/push/cron
 * Endpoint kích hoạt bộ nhắc nhở hằng ngày cho Vercel Schedules / External Cron (bảo vệ bằng CRON_SECRET).
 */
router.get('/cron', handleCronDispatch)
router.post('/cron', handleCronDispatch)

export default router
