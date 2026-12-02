import React from 'react'
import { Link } from 'react-router-dom'
import { BellRing, Flame } from 'lucide-react'

/**
 * Huy hiệu chuỗi ngày ghi chép (Logging Streak) nhỏ gọn đặt ở phần chào trên Dashboard.
 */
export const LoggingStreakBadge = ({
  streak = 0,
  loggedToday = false,
  onQuickLog = () => {},
}) => {
  const safeStreak = Math.max(0, Number(streak) || 0)

  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap">
      <button
        type="button"
        onClick={onQuickLog}
        title={
          loggedToday
            ? `Bạn đã giữ chuỗi ghi chép ${safeStreak} ngày liên tiếp`
            : 'Chạm để ghi nhanh giao dịch hôm nay và giữ chuỗi'
        }
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
          loggedToday
            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50'
            : 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border-amber-200/90 dark:border-amber-800/60 hover:bg-amber-100/80 dark:hover:bg-amber-900/50'
        }`}
      >
        <Flame
          className={`w-3.5 h-3.5 shrink-0 ${
            loggedToday
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-amber-600 dark:text-amber-400'
          }`}
        />
        <span className="num-tabular">
          {safeStreak > 0 ? `Chuỗi ${safeStreak} ngày` : 'Bắt đầu chuỗi ghi chép'}
        </span>
        {!loggedToday && (
          <span className="text-[11px] font-medium opacity-80 hidden sm:inline">
            · Chưa ghi hôm nay
          </span>
        )}
      </button>

      <Link
        to="/profile#reminders"
        title="Cài đặt giờ nhắc nhở hằng ngày"
        aria-label="Cài đặt giờ nhắc nhở hằng ngày"
        className="w-8 h-8 rounded-full bg-white dark:bg-[#10171E] hover:bg-[#ECEEE8] dark:hover:bg-[#16202A] border border-[#0F1A17]/[0.09] dark:border-white/[0.09] text-[#52605B] dark:text-[#90A39C] hover:text-brand-700 dark:hover:text-brand-300 flex items-center justify-center transition-colors"
      >
        <BellRing className="w-3.5 h-3.5" />
      </Link>
    </div>
  )
}

export default LoggingStreakBadge
