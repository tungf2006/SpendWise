import React from 'react'

const OUTER_VARIANTS = {
  bezel:
    'rounded-[2rem] p-1.5 bg-[var(--sw-surface-l1-bezel)] ring-1 ring-[var(--sw-bezel-ring)] shadow-[var(--sw-shadow-card)]',
  hero:
    'rounded-[2.25rem] p-2 [background:var(--sw-hero-outer)] ring-1 ring-[var(--sw-bezel-ring)] shadow-[var(--sw-shadow-elevated)]',
  elevated:
    'rounded-2xl bg-[var(--sw-surface-l2)] border border-[var(--sw-border-hairline)] [box-shadow:var(--sw-rim-top),var(--sw-shadow-card)]',
  inset:
    'rounded-2xl bg-[var(--sw-surface-l1)] border border-[var(--sw-border-hairline)]',
}

const INNER_VARIANTS = {
  bezel:
    'rounded-[calc(2rem-0.375rem)] bg-[var(--sw-surface-l2)] border border-[var(--sw-border-hairline)] [box-shadow:var(--sw-rim-top)]',
  hero:
    'rounded-[calc(2.25rem-0.5rem)] [background:var(--sw-hero-inner)] text-[var(--sw-hero-text)] border border-[var(--sw-border-hairline)] [box-shadow:var(--sw-rim-top)]',
}

const INTERACTIVE_OUTER =
  'transition-[border-color,box-shadow,transform] duration-200 hover:shadow-[var(--sw-shadow-elevated)] active:scale-[0.99]'

const INTERACTIVE_INNER =
  'transition-[border-color,background-color] duration-200 hover:border-[var(--sw-border-strong)]'

export function SurfaceCard({
  as: Component = 'div',
  variant = 'bezel',
  interactive = false,
  className = '',
  innerClassName = '',
  children,
  ...rest
}) {
  const resolvedVariant = OUTER_VARIANTS[variant] ? variant : 'bezel'
  const isNested = resolvedVariant === 'bezel' || resolvedVariant === 'hero'
  const outerBase = OUTER_VARIANTS[resolvedVariant]
  const outerClasses = [outerBase, interactive ? INTERACTIVE_OUTER : '', className]
    .filter(Boolean)
    .join(' ')

  if (!isNested) {
    const flatInteractive = interactive
      ? 'hover:border-[var(--sw-border-strong)] hover:bg-[var(--sw-surface-l3)]'
      : ''
    return (
      <Component
        className={[outerClasses, flatInteractive].filter(Boolean).join(' ')}
        {...rest}
      >
        {children}
      </Component>
    )
  }

  const innerBase = INNER_VARIANTS[resolvedVariant]
  const innerClasses = [
    innerBase,
    interactive ? INTERACTIVE_INNER : '',
    innerClassName,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Component className={outerClasses} {...rest}>
      <div className={innerClasses}>{children}</div>
    </Component>
  )
}
