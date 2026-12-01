import React from 'react'

/**
 * Reusable PageHeader component theo phong cách Neo-Banking Editorial
 */
export const PageHeader = ({
  eyebrow = '',
  title = '',
  description = '',
  actions = null,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 pb-5 border-b border-[#0F1A17]/[0.08] dark:border-white/[0.08]">
      <div className="min-w-0 flex-1">
        {eyebrow ? (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-400 mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-600 dark:bg-brand-400" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
        ) : null}
        <h1 className="font-display font-bold text-2xl sm:text-[30px] leading-tight text-[#0F1A17] dark:text-[#F1F5F3] tracking-tight">
          {title}
        </h1>
        {description ? (
          <p className="text-xs sm:text-sm text-[#52605B] dark:text-[#90A39C] mt-1.5 max-w-[65ch] leading-relaxed">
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
