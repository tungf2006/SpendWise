import { describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import { createApp } from '../app.js'
import {
  buildReminderCopy,
  calculateLoggingStreak,
  sendWebPushNotification,
} from '../services/reminderService.js'

describe('Giai đoạn 2 — reminderService (Streak & Duolingo-style Copy)', () => {
  it('tính đúng chuỗi ngày liên tiếp khi đã ghi hôm nay và khi mới ghi đến hôm qua', () => {
    const loggedToday = calculateLoggingStreak(
      ['2026-12-02', '2026-12-01', '2026-11-30', '2026-11-28'],
      '2026-12-02'
    )
    expect(loggedToday).toEqual({
      streak: 3,
      loggedToday: true,
      lastLoggedDate: '2026-12-02',
    })

    const missedToday = calculateLoggingStreak(
      ['2026-12-01', '2026-11-30', '2026-11-29'],
      '2026-12-02'
    )
    expect(missedToday).toEqual({
      streak: 3,
      loggedToday: false,
      lastLoggedDate: '2026-12-01',
    })

    const brokenStreak = calculateLoggingStreak(['2026-11-28', 'invalid', '2026-12-05'], '2026-12-02')
    expect(brokenStreak).toEqual({
      streak: 0,
      loggedToday: false,
      lastLoggedDate: '2026-11-28',
    })
  })

  it('sinh câu nhắc đúng cho 3 phong cách playful / gentle / strict và cảnh báo ngân sách', () => {
    const playful = buildReminderCopy({ tone: 'playful', streak: 5, loggedToday: false })
    expect(playful.title).toContain('5 ngày')
    expect(playful.url).toBe('/#quick-entry')

    const gentle = buildReminderCopy({ tone: 'gentle', streak: 2, loggedToday: false })
    expect(gentle.body).toContain('2 ngày')

    const strict = buildReminderCopy({ tone: 'strict', streak: 4, loggedToday: false })
    expect(strict.body).toContain('4 ngày')

    const budgetWarn = buildReminderCopy({
      tone: 'playful',
      streak: 3,
      loggedToday: true,
      budgetAlert: { categoryName: 'Ăn uống', percent: 105 },
    })
    expect(budgetWarn.body).toContain('Ăn uống')
    expect(budgetWarn.body).toContain('105%')
    expect(budgetWarn.url).toBe('/budgets')
  })

  it('sendWebPushNotification phát hiện subscription hết hạn (HTTP 410 Gone)', async () => {
    const prevPub = process.env.VAPID_PUBLIC_KEY
    const prevPriv = process.env.VAPID_PRIVATE_KEY
    process.env.VAPID_PUBLIC_KEY = 'BElTestPublicKeyValueForUnitTestOnly123456'
    process.env.VAPID_PRIVATE_KEY = 'PrivateKeyValueForUnitTestOnly123456'

    const mockPush = {
      setVapidDetails: vi.fn(),
      sendNotification: vi.fn().mockRejectedValue({ statusCode: 410, message: 'Gone' }),
    }

    try {
      const result = await sendWebPushNotification(
        { endpoint: 'https://push.example.com/sub', p256dh: 'abc', auth: 'def' },
        { title: 'Test', body: 'Hello' },
        mockPush
      )
      expect(result.ok).toBe(false)
      expect(result.expired).toBe(true)
      expect(result.statusCode).toBe(410)
    } finally {
      if (prevPub === undefined) delete process.env.VAPID_PUBLIC_KEY
      else process.env.VAPID_PUBLIC_KEY = prevPub
      if (prevPriv === undefined) delete process.env.VAPID_PRIVATE_KEY
      else process.env.VAPID_PRIVATE_KEY = prevPriv
    }
  })
})

describe('Giai đoạn 2 — /api/push Express routes security & contracts', () => {
  const app = createApp()

  it('GET /api/push/vapid-public-key trả về trạng thái công khai và không lộ private key', async () => {
    const res = await request(app).get('/api/push/vapid-public-key')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(typeof res.body.configured).toBe('boolean')
    expect(res.body).not.toHaveProperty('privateKey')
  })

  it('từ chối 401 khi gọi các endpoint /api/push/* bảo vệ mà không có Bearer JWT', async () => {
    const [prefGet, prefPut, subPost, testPost] = await Promise.all([
      request(app).get('/api/push/preferences'),
      request(app).put('/api/push/preferences').send({ enabled: true, reminder_time: '20:30' }),
      request(app).post('/api/push/subscribe').send({ subscription: { endpoint: 'https://a.b' } }),
      request(app).post('/api/push/test').send({ tone: 'playful' }),
    ])

    expect(prefGet.status).toBe(401)
    expect(prefPut.status).toBe(401)
    expect(subPost.status).toBe(401)
    expect(testPost.status).toBe(401)
  })

  it('POST /api/push/cron trả về 503 khi thiếu CRON_SECRET, 401 khi sai token, và 200 khi đúng CRON_SECRET', async () => {
    const prevSecret = process.env.CRON_SECRET
    try {
      delete process.env.CRON_SECRET
      const missingRes = await request(app).post('/api/push/cron')
      expect(missingRes.status).toBe(503)

      process.env.CRON_SECRET = 'test-cron-secret-1234567890'
      const unauthorizedRes = await request(app)
        .post('/api/push/cron')
        .set('Authorization', 'Bearer wrong-secret')
      expect(unauthorizedRes.status).toBe(401)

      const okRes = await request(app)
        .post('/api/push/cron')
        .set('Authorization', 'Bearer test-cron-secret-1234567890')
      expect(okRes.status).toBe(200)
      expect(okRes.body.success).toBe(true)
    } finally {
      if (prevSecret === undefined) delete process.env.CRON_SECRET
      else process.env.CRON_SECRET = prevSecret
    }
  })
})
