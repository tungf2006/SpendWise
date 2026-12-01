import React from 'react'
import { Check, Circle } from 'lucide-react'
import { getPasswordStrength } from '@/utils/passwordStrength'

export function PasswordStrengthMeter({ password = '' }) {
  const strength = getPasswordStrength(password)
  const segments = [1, 2, 3, 4]

  const criteria = [
    { key: 'minLength', label: 'Ít nhất 8 ký tự', ok: strength.checks.minLength },
    { key: 'hasUpper', label: 'Có chữ hoa (A-Z)', ok: strength.checks.hasUpper },
    { key: 'hasLower', label: 'Có chữ thường (a-z)', ok: strength.checks.hasLower },
    { key: 'hasNumber', label: 'Có chữ số (0-9)', ok: strength.checks.hasNumber },
  ]

  return (
    <div className="mt-1 mb-2 space-y-2" aria-live="polite">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[var(--sw-text-muted)] font-medium">Độ mạnh mật khẩu</span>
        <span className={`font-semibold ${strength.textColor}`}>{strength.label}</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5" role="progressbar" aria-valuenow={strength.score} aria-valuemin={0} aria-valuemax={4} aria-label="Độ mạnh mật khẩu">
        {segments.map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              strength.score >= step ? strength.barColor : 'bg-[var(--sw-border-hairline)]'
            }`}
          />
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 pt-0.5 text-[11px]">
        {criteria.map((item) => (
          <li
            key={item.key}
            className={`flex items-center gap-1.5 transition-colors ${
              item.ok ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-[var(--sw-text-muted)]'
            }`}
          >
            {item.ok ? (
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="w-3 h-3 shrink-0 opacity-60" aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
