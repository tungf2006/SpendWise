import React, { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import {
  EASE_PROGRESS,
  SPRING_SNAPPY,
  SPRING_TACTILE,
  pageTransitionVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from '@/utils/motionTokens'

export function PageTransition({ children, className = '' }) {
  const reduced = useReducedMotion()
  return (
    <m.div
      variants={pageTransitionVariants}
      initial={reduced ? false : 'initial'}
      animate="animate"
      exit={reduced ? undefined : 'exit'}
      className={className}
    >
      {children}
    </m.div>
  )
}

export function StaggerList({ children, className = '' }) {
  const reduced = useReducedMotion()
  return (
    <m.div
      variants={staggerContainerVariants}
      initial={reduced ? false : 'hidden'}
      animate="visible"
      className={className}
    >
      {children}
    </m.div>
  )
}

export function StaggerItem({ children, className = '' }) {
  return (
    <m.div variants={staggerItemVariants} className={className}>
      {children}
    </m.div>
  )
}

const BUTTON_VARIANTS = {
  primary:
    'bg-[var(--sw-accent)] hover:bg-[var(--sw-accent-hover)] text-[var(--sw-on-accent)] shadow-[var(--sw-shadow-card)]',
  secondary:
    'bg-[var(--sw-surface-l2)] hover:bg-[var(--sw-surface-l3)] text-[var(--sw-text-primary)] border border-[var(--sw-border-hairline)] hover:border-[var(--sw-border-strong)]',
  ghost:
    'bg-transparent hover:bg-[var(--sw-surface-l1)] text-[var(--sw-text-secondary)]',
  danger:
    'bg-[var(--sw-danger-bg)] hover:bg-[var(--sw-danger-hover)] text-[var(--sw-on-danger)] shadow-[var(--sw-shadow-card)]',
}

const BUTTON_SIZES = {
  sm: 'min-h-[44px] sm:min-h-[40px] px-4 py-2 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-sm',
}

const TRAILING_BADGE_VARIANTS = {
  primary: 'bg-black/15 dark:bg-black/20 text-current',
  secondary: 'bg-[var(--sw-surface-l1)] text-[var(--sw-text-primary)]',
  ghost: 'bg-[var(--sw-surface-l1)] text-[var(--sw-text-primary)]',
  danger: 'bg-black/15 dark:bg-black/20 text-current',
}

export function TactileButton({
  type = 'button',
  variant = 'primary',
  size = 'md',
  trailingIcon = null,
  loading = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  const reduced = useReducedMotion()
  const isDisabled = disabled || loading
  const variantCls = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary
  const sizeCls = BUTTON_SIZES[size] || BUTTON_SIZES.md
  const trailingCls = TRAILING_BADGE_VARIANTS[variant] || TRAILING_BADGE_VARIANTS.primary

  return (
    <m.button
      type={type}
      disabled={isDisabled}
      aria-disabled={isDisabled || undefined}
      aria-busy={loading || undefined}
      whileTap={reduced || isDisabled ? undefined : { scale: 0.98 }}
      transition={SPRING_TACTILE}
      className={[
        'group inline-flex items-center justify-center gap-2.5 rounded-full font-semibold whitespace-nowrap cursor-pointer',
        'transition-[background-color,border-color,color,opacity,box-shadow] duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        trailingIcon ? 'pr-2.5' : '',
        variantCls,
        sizeCls,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <span>{children}</span>
      {trailingIcon ? (
        <span
          aria-hidden="true"
          className={[
            'w-7 h-7 rounded-full flex items-center justify-center shrink-0',
            'transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-[1px] group-hover:scale-105',
            trailingCls,
          ].join(' ')}
        >
          {trailingIcon}
        </span>
      ) : null}
    </m.button>
  )
}

export function AnimatedCounter({
  value = 0,
  formatter = (val) => String(Math.round(val)),
  duration = 550,
  className = '',
}) {
  const reduced = useReducedMotion()
  const target = Number.isFinite(Number(value)) ? Number(value) : 0
  const [display, setDisplay] = useState(target)
  const prevRef = useRef(target)
  const isImmediate = Boolean(reduced) || !Number.isFinite(duration) || duration <= 0

  useEffect(() => {
    if (typeof window === 'undefined' || isImmediate) {
      prevRef.current = target
      return undefined
    }

    const startValue = prevRef.current
    if (startValue === target) {
      const syncRaf = window.requestAnimationFrame(() => {
        setDisplay(target)
      })
      return () => window.cancelAnimationFrame(syncRaf)
    }

    let rafId = 0
    let startTime = null

    const tick = (now) => {
      if (startTime === null) {
        startTime = now
      }
      const elapsed = now - startTime
      const progress = Math.min(1, Math.max(0, elapsed / duration))
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = startValue + (target - startValue) * eased
      setDisplay(current)
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        prevRef.current = target
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      prevRef.current = target
    }
  }, [target, duration, isImmediate])

  return (
    <span className={['font-money', className].filter(Boolean).join(' ')}>
      {formatter(isImmediate ? target : display)}
    </span>
  )
}

const PROGRESS_TONES = {
  safe: 'bg-emerald-500 dark:bg-emerald-400',
  warning: 'bg-amber-500 dark:bg-amber-400',
  exceeded: 'bg-rose-500 dark:bg-rose-400',
  accent: 'bg-[var(--sw-accent)]',
}

export function AnimatedProgressBar({
  percent = 0,
  tone = 'safe',
  heightClass = 'h-2.5',
  className = '',
  barClassName = '',
  ariaLabel = 'Tiến độ',
}) {
  const reduced = useReducedMotion()
  const clamped = Math.min(100, Math.max(0, Number(percent) || 0))
  const ratio = clamped / 100
  const toneCls = PROGRESS_TONES[tone] || PROGRESS_TONES.safe

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={[
        'w-full overflow-hidden rounded-full bg-[var(--sw-surface-l1)] border border-[var(--sw-border-hairline)]',
        heightClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <m.div
        style={{ transformOrigin: 'left center' }}
        initial={reduced ? false : { scaleX: 0 }}
        animate={{ scaleX: ratio }}
        transition={reduced ? { duration: 0 } : { duration: 0.65, ease: EASE_PROGRESS }}
        className={['h-full w-full rounded-full', toneCls, barClassName]
          .filter(Boolean)
          .join(' ')}
      />
    </div>
  )
}

export function SegmentedPill({
  options = [],
  value,
  onChange,
  layoutId = 'sw-segmented-pill',
  size = 'md',
  ariaLabel = 'Lựa chọn chế độ',
  className = '',
}) {
  const reduced = useReducedMotion()
  const btnHeight = size === 'sm' ? 'min-h-[44px] sm:min-h-[38px] px-3 text-xs' : 'min-h-[44px] px-4 text-xs sm:text-sm'

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'inline-flex items-center gap-1 p-1 rounded-full bg-[var(--sw-surface-l1)] border border-[var(--sw-border-hairline)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(option.value)}
            className={[
              'relative rounded-full font-semibold whitespace-nowrap cursor-pointer',
              'transition-colors duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]',
              btnHeight,
              isActive
                ? 'text-[var(--sw-on-accent)]'
                : 'text-[var(--sw-text-secondary)] hover:text-[var(--sw-text-primary)]',
            ].join(' ')}
          >
            {isActive ? (
              <m.span
                layoutId={reduced ? undefined : layoutId}
                transition={SPRING_SNAPPY}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[var(--sw-accent)] shadow-[var(--sw-shadow-card)]"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {option.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
