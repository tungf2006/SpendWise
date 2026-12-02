import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Bell,
  BellOff,
  BellRing,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Send,
  Sparkles,
} from 'lucide-react'
import { SurfaceCard } from '@/components/ui/SurfaceCard'
import { TactileButton } from '@/components/ui/MotionPrimitives'
import {
  DEFAULT_REMINDER_PREFERENCES,
  REMINDER_TONE_OPTIONS,
  buildLocalReminderPreview,
  disableDevicePushSubscription,
  enableDevicePushSubscription,
  getNotificationSupportState,
  loadReminderSettings,
  saveReminderSettings,
  sendTestReminderNotification,
} from '@/services/pushReminderService'

/**
 * Thẻ cấu hình "Con cú SpendWise" — Nhắc nhở hằng ngày kiểu Duolingo (Giai đoạn 2).
 */
export const ReminderSettingsCard = ({ userId }) => {
  const [prefs, setPrefs] = useState({ ...DEFAULT_REMINDER_PREFERENCES })
  const [streakInfo, setStreakInfo] = useState({ streak: 0, loggedToday: false, lastLoggedDate: null })
  const [subscriptionCount, setSubscriptionCount] = useState(0)
  const [permission, setPermission] = useState(() => getNotificationSupportState().permission)
  const [loading, setLoading] = useState(() => Boolean(userId))
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' })

  useEffect(() => {
    let active = true
    if (!userId) return undefined

    const fetchSettings = async () => {
      try {
        const result = await loadReminderSettings(userId)
        if (!active) return
        setPrefs(result.preferences)
        setStreakInfo(result.streak)
        setSubscriptionCount(result.subscriptionCount)
        setPermission(getNotificationSupportState().permission)
      } catch {
        if (!active) return
        setStatusMsg({
          type: 'error',
          text: 'Không thể tải cấu hình nhắc nhở lúc này.',
        })
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchSettings()
    return () => {
      active = false
    }
  }, [userId])

  const previewCopy = useMemo(
    () =>
      buildLocalReminderPreview({
        tone: prefs.tone,
        streak: streakInfo.streak,
        loggedToday: false,
      }),
    [prefs.tone, streakInfo.streak]
  )

  const handleToggleEnabled = async () => {
    setStatusMsg({ type: '', text: '' })
    const nextEnabled = !prefs.enabled

    if (nextEnabled) {
      setSaving(true)
      try {
        const subResult = await enableDevicePushSubscription()
        setPermission(getNotificationSupportState().permission)

        if (!subResult.ok) {
          setStatusMsg({ type: 'error', text: subResult.message })
          return
        }

        const updated = { ...prefs, enabled: true }
        setPrefs(updated)
        const saveRes = await saveReminderSettings(userId, updated)
        if (subResult.mode === 'web-push') {
          setSubscriptionCount((prev) => Math.max(1, prev))
        }
        setStatusMsg({
          type: saveRes.synced ? 'success' : 'warning',
          text: saveRes.synced ? subResult.message : saveRes.warning || subResult.message,
        })
      } catch (err) {
        setStatusMsg({
          type: 'error',
          text: err?.message || 'Không thể bật thông báo nhắc nhở lúc này.',
        })
      } finally {
        setSaving(false)
      }
      return
    }

    setSaving(true)
    try {
      await disableDevicePushSubscription()
      const updated = { ...prefs, enabled: false }
      setPrefs(updated)
      const saveRes = await saveReminderSettings(userId, updated)
      setSubscriptionCount(0)
      setStatusMsg({
        type: saveRes.synced ? 'success' : 'warning',
        text: saveRes.synced
          ? 'Đã tắt thông báo nhắc nhở hằng ngày trên thiết bị này.'
          : saveRes.warning || 'Đã tắt thông báo trên thiết bị này (chưa đồng bộ được máy chủ).',
      })
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err?.message || 'Không thể tắt thông báo nhắc nhở lúc này.',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (!userId) return
    setSaving(true)
    setStatusMsg({ type: '', text: '' })

    try {
      const result = await saveReminderSettings(userId, prefs)
      setPrefs(result.preferences)
      setStatusMsg({
        type: result.synced ? 'success' : 'warning',
        text: result.synced
          ? 'Đã lưu lịch nhắc nhở hằng ngày thành công!'
          : result.warning || 'Đã lưu cài đặt nhắc nhở trên thiết bị này.',
      })
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err?.message || 'Không thể lưu cấu hình nhắc nhở.',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSendTest = async () => {
    setTesting(true)
    setStatusMsg({ type: '', text: '' })
    try {
      const result = await sendTestReminderNotification({
        tone: prefs.tone,
        streak: streakInfo.streak,
        loggedToday: streakInfo.loggedToday,
      })
      setPermission(getNotificationSupportState().permission)
      setStatusMsg({
        type: result.ok ? 'success' : 'error',
        text: result.message,
      })
    } finally {
      setTesting(false)
    }
  }

  const permissionBadge =
    permission === 'granted'
      ? {
          label: subscriptionCount > 0 ? `Web Push đang bật (${subscriptionCount} thiết bị)` : 'Trình duyệt đã cấp quyền',
          className:
            'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
        }
      : permission === 'denied'
        ? {
            label: 'Đang bị chặn quyền thông báo',
            className:
              'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60',
          }
        : {
            label: 'Chưa bật thông báo đẩy',
            className:
              'bg-[#F4F5F0] dark:bg-[#16202A] text-[#52605B] dark:text-[#90A39C] border-[#0F1A17]/[0.08] dark:border-white/[0.08]',
          }

  return (
    <section id="reminders" aria-labelledby="reminder-settings-heading">
      <SurfaceCard tier="l2" padding="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#07221B] dark:bg-brand-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <BellRing className="w-5 h-5 text-brand-300 dark:text-white" />
            </div>
            <div>
              <h3
                id="reminder-settings-heading"
                className="font-heading font-bold text-base sm:text-lg text-[var(--sw-text-primary)]"
              >
                Nhắc nhở hằng ngày &amp; Chuỗi Streak
              </h3>
              <p className="text-xs sm:text-sm text-[var(--sw-text-muted)] mt-0.5">
                Giữ thói quen chốt sổ mỗi ngày kiểu Duolingo — chỉ nhắc đúng giờ khi hôm nay bạn chưa ghi giao dịch.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border self-start shrink-0 ${permissionBadge.className}`}
          >
            {permission === 'granted' ? (
              <Bell className="w-3.5 h-3.5" />
            ) : (
              <BellOff className="w-3.5 h-3.5" />
            )}
            <span>{permissionBadge.label}</span>
          </span>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-14 rounded-2xl bg-[#ECEEE8] dark:bg-[#16202A]" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="h-20 rounded-2xl bg-[#ECEEE8] dark:bg-[#16202A]" />
              <div className="h-20 rounded-2xl bg-[#ECEEE8] dark:bg-[#16202A]" />
              <div className="h-20 rounded-2xl bg-[#ECEEE8] dark:bg-[#16202A]" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-5">
            {statusMsg.text ? (
              <div
                role={statusMsg.type === 'error' ? 'alert' : 'status'}
                className={`rounded-2xl p-3.5 text-xs sm:text-sm flex items-start gap-2.5 border ${
                  statusMsg.type === 'success'
                    ? 'bg-[var(--sw-income-bg)] text-[var(--sw-income)] border-[var(--sw-accent-border)]'
                    : statusMsg.type === 'warning'
                      ? 'bg-[var(--sw-warning-bg)] text-amber-800 dark:text-amber-200 border-amber-300/70 dark:border-amber-700/60'
                      : 'bg-[var(--sw-expense-bg)] text-[var(--sw-expense)] border-rose-300/60 dark:border-rose-800/60'
                }`}
              >
                {statusMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            ) : null}

            {/* Streak status + Master switch */}
            <div className="rounded-2xl p-4 bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--sw-text-primary)]">
                    {streakInfo.streak > 0
                      ? `Chuỗi hiện tại: ${streakInfo.streak} ngày liên tiếp`
                      : 'Chưa có chuỗi ghi chép liên tiếp'}
                  </p>
                  <p className="text-xs text-[var(--sw-text-muted)]">
                    {streakInfo.loggedToday
                      ? 'Hôm nay bạn đã ghi giao dịch rồi — chuỗi đang an toàn!'
                      : 'Hôm nay chưa có giao dịch nào — bật nhắc nhở để không bỏ lỡ.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={prefs.enabled}
                disabled={saving}
                onClick={handleToggleEnabled}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                  prefs.enabled
                    ? 'bg-[#07221B] dark:bg-brand-600 text-white border-[#07221B] dark:border-brand-500'
                    : 'bg-white dark:bg-[#10171E] text-[var(--sw-text-primary)] border-[var(--sw-border-strong)] hover:bg-[#ECEEE8] dark:hover:bg-[#1D2B38]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    prefs.enabled ? 'bg-brand-400 dark:bg-white' : 'bg-slate-400'
                  }`}
                />
                <span>{prefs.enabled ? 'Đang bật nhắc nhở' : 'Bật thông báo đẩy'}</span>
              </button>
            </div>

            {/* Time + Scenarios */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl p-4 bg-white dark:bg-[#10171E] border border-[var(--sw-border-hairline)]">
                <label
                  htmlFor="reminder-time-input"
                  className="flex items-center gap-2 text-xs font-semibold text-[var(--sw-text-primary)] mb-2"
                >
                  <Clock className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  <span>Khung giờ nhắc hằng ngày (giờ Việt Nam)</span>
                </label>
                <input
                  id="reminder-time-input"
                  type="time"
                  value={prefs.reminder_time}
                  onChange={(e) =>
                    setPrefs((prev) => ({ ...prev, reminder_time: e.target.value || '20:30' }))
                  }
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F4F5F0] dark:bg-[#16202A] border border-[var(--sw-border-hairline)] text-sm font-semibold text-[var(--sw-text-primary)] focus:outline-none focus:ring-2 focus:ring-brand-600/40"
                />
                <p className="text-[11px] text-[var(--sw-text-muted)] mt-2">
                  Gợi ý khung giờ vàng: <strong>20:00 – 21:00</strong> sau bữa tối để chốt sổ trong 10 giây.
                </p>
              </div>

              <div className="rounded-2xl p-4 bg-white dark:bg-[#10171E] border border-[var(--sw-border-hairline)] space-y-3">
                <p className="text-xs font-semibold text-[var(--sw-text-primary)]">
                  Kịch bản kích hoạt thông báo
                </p>
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[var(--sw-text-secondary)]">
                  <input
                    type="checkbox"
                    checked={prefs.notify_daily_checkin}
                    onChange={(e) =>
                      setPrefs((prev) => ({ ...prev, notify_daily_checkin: e.target.checked }))
                    }
                    className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span>
                    <strong>Nhắc chốt sổ hằng ngày</strong> (chỉ gửi nếu hôm nay chưa có giao dịch nào — không spam)
                  </span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[var(--sw-text-secondary)]">
                  <input
                    type="checkbox"
                    checked={prefs.notify_budget_alerts}
                    onChange={(e) =>
                      setPrefs((prev) => ({ ...prev, notify_budget_alerts: e.target.checked }))
                    }
                    className="mt-0.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span>
                    <strong>Cảnh báo ngân sách</strong> khi danh mục chạm 80% hoặc vượt 100% hạn mức tháng
                  </span>
                </label>
              </div>
            </div>

            {/* Tone selector */}
            <div>
              <p className="text-xs font-semibold text-[var(--sw-text-primary)] mb-2.5">
                Chọn phong cách nhắc nhở
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {REMINDER_TONE_OPTIONS.map((option) => {
                  const selected = prefs.tone === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPrefs((prev) => ({ ...prev, tone: option.value }))}
                      className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#07221B] dark:bg-brand-600 text-white border-[#07221B] dark:border-brand-500 shadow-soft-sm'
                          : 'bg-[#F4F5F0] dark:bg-[#16202A] text-[var(--sw-text-primary)] border-[var(--sw-border-hairline)] hover:border-brand-600/40'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base" aria-hidden="true">
                          {option.emoji}
                        </span>
                        <span className="text-xs font-bold">{option.label}</span>
                      </div>
                      <p
                        className={`text-[11px] leading-relaxed ${
                          selected ? 'text-emerald-100/85' : 'text-[var(--sw-text-muted)]'
                        }`}
                      >
                        {option.description}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Live Notification Preview */}
            <div className="rounded-2xl p-4 bg-gradient-to-br from-[#F4FBF8] to-[#ECEEE8] dark:from-[#0E1B1A] dark:to-[#10171E] border border-brand-600/20 dark:border-brand-500/25">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Xem trước thông báo lúc {prefs.reminder_time}</span>
                </span>
                <span className="text-[11px] text-[var(--sw-text-muted)]">SpendWise · Ngay bây giờ</span>
              </div>
              <div className="rounded-xl bg-white/95 dark:bg-[#16202A]/95 p-3.5 border border-[#0F1A17]/[0.07] dark:border-white/[0.08] shadow-soft-sm">
                <p className="text-xs sm:text-sm font-bold text-[#0F1A17] dark:text-[#F1F5F3]">
                  {previewCopy.title}
                </p>
                <p className="text-xs text-[#52605B] dark:text-[#90A39C] mt-1 leading-relaxed">
                  {previewCopy.body}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                disabled={testing}
                onClick={handleSendTest}
                className="h-10 px-4 rounded-xl bg-[#F4F5F0] dark:bg-[#16202A] hover:bg-[#E7ECE8] dark:hover:bg-[#1E2B38] border border-[var(--sw-border-strong)] text-xs font-semibold text-[var(--sw-text-primary)] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang gửi thử...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                    <span>Gửi thử thông báo ngay</span>
                  </>
                )}
              </button>

              <TactileButton
                type="submit"
                variant="primary"
                size="md"
                loading={saving}
                disabled={saving}
              >
                <span className="inline-flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>{saving ? 'Đang lưu...' : 'Lưu cài đặt nhắc nhở'}</span>
                </span>
              </TactileButton>
            </div>
          </form>
        )}
      </SurfaceCard>
    </section>
  )
}

export default ReminderSettingsCard
