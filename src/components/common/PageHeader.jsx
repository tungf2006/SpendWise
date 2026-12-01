import React from 'react'

/**
 * Reusable PageHeader component tuân thủ chuẩn Typography và Spacing SpendWise
 */
export const PageHeader = ({
  eyebrow = '',
  title = '',
  description = '',
  actions = null,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div className="min-w-0 flex-1">
        {eyebrow ? (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--sw-accent-soft)] text-[var(--sw-accent)] text-[10px] font-semibold tracking-wider uppercase mb-1.5 border border-[var(--sw-accent-border)]">
            {eyebrow}
          </div>
        ) : null}
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[var(--sw-text-primary)] tracking-tight">
          {title}
        </h1>
        {description ? (
          <p className="text-xs sm:text-sm text-[var(--sw-text-muted)] mt-1 max-w-2xl leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 self-start sm:self-auto shrink-0">
          {actions}
        </div>
      ) : null}
    </div>
  )
}
