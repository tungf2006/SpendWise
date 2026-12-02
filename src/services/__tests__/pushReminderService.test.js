import { describe, expect, it } from 'vitest'
import {
  DEFAULT_REMINDER_PREFERENCES,
  buildLocalReminderPreview,
  computeLoggingStreak,
  readLocalReminderPrefs,
  urlBase64ToUint8Array,
  writeLocalReminderPrefs,
} from '../pushReminderService'

describe('pushReminderService (Client helpers — Giai đoạn 2)', () => {
  it('chuyển đổi chuẩn URL-safe Base64 VAPID public key sang Uint8Array', () => {
    const bytes = urlBase64ToUint8Array('SGVsbG8')
    expect(bytes).toBeInstanceOf(Uint8Array)
    expect(Array.from(bytes)).toEqual([72, 101, 108, 108, 111])
  })

  it('tính chuỗi Logging Streak đồng bộ với Backend theo múi giờ Việt Nam', () => {
    const res = computeLoggingStreak(
      ['2026-12-02', '2026-12-02', '2026-12-01', '2026-11-30'],
      '2026-12-02'
    )
    expect(res).toEqual({
      streak: 3,
      loggedToday: true,
      lastLoggedDate: '2026-12-02',
    })
  })

  it('sinh xem trước câu nhắc cho đủ 3 phong cách nhắc nhở', () => {
    const playful = buildLocalReminderPreview({ tone: 'playful', streak: 4, loggedToday: false })
    const gentle = buildLocalReminderPreview({ tone: 'gentle', streak: 4, loggedToday: false })
    const strict = buildLocalReminderPreview({ tone: 'strict', streak: 4, loggedToday: false })

    expect(playful.title).toContain('4 ngày')
    expect(gentle.body).toContain('4 ngày')
    expect(strict.body).toContain('4 ngày')
    expect(playful.title).not.toBe(strict.title)
  })

  it('lưu và đọc cấu hình nhắc nhở từ localStorage, tự chuẩn hóa giá trị không hợp lệ', () => {
    const map = new Map()
    const storage = {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => map.set(k, String(v)),
    }

    expect(readLocalReminderPrefs('u1', storage)).toEqual(DEFAULT_REMINDER_PREFERENCES)

    writeLocalReminderPrefs(
      'u1',
      {
        enabled: true,
        reminder_time: '21:15',
        tone: 'strict',
        notify_daily_checkin: true,
        notify_budget_alerts: false,
      },
      storage
    )

    expect(readLocalReminderPrefs('u1', storage)).toMatchObject({
      enabled: true,
      reminder_time: '21:15',
      tone: 'strict',
      notify_daily_checkin: true,
      notify_budget_alerts: false,
    })

    // Dữ liệu lỗi từ storage phải tự hồi về mặc định an toàn
    storage.setItem(
      'spendwise:reminder-prefs:u2',
      JSON.stringify({ enabled: true, reminder_time: '99:99', tone: 'weird' })
    )
    expect(readLocalReminderPrefs('u2', storage)).toMatchObject({
      enabled: true,
      reminder_time: '20:30',
      tone: 'playful',
    })
  })
})
