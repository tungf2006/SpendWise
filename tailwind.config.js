/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Emerald Vault — Neo-Banking Editorial Primary
        brand: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#0B6E57',
          700: '#085745',
          800: '#074436',
          900: '#06362B',
          950: '#032019',
        },
        // Warm Brass / Amber Accent
        brass: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          400: '#F59E0B',
          500: '#D97706',
          600: '#B45309',
          700: '#92400E',
        },
        sts: {
          safe: '#0B6E57',      // Xanh ngọc bảo tín an toàn
          warning: '#D97706',   // Hổ phách cảnh báo
          danger: '#BE123C',    // Đỏ thẫm vượt mức
        },
        surface: {
          DEFAULT: '#FFFFFF',
          canvas: '#F4F5F0',
          soft: '#ECEEE8',
          muted: '#E4E7DF',
          dark: '#090D11',
          darkCard: '#10171E',
          darkElevated: '#16202A',
        },
        ink: {
          DEFAULT: '#0F1A17',
          muted: '#52605B',
          subtle: '#7B8A84',
        },
        sw: {
          'bg-l0': 'var(--sw-bg-l0)',
          l1: 'var(--sw-surface-l1)',
          'l1-bezel': 'var(--sw-surface-l1-bezel)',
          l2: 'var(--sw-surface-l2)',
          l3: 'var(--sw-surface-l3)',
          glass: 'var(--sw-surface-glass)',
          'glass-solid': 'var(--sw-surface-glass-solid)',
          hairline: 'var(--sw-border-hairline)',
          strong: 'var(--sw-border-strong)',
          primary: 'var(--sw-text-primary)',
          secondary: 'var(--sw-text-secondary)',
          muted: 'var(--sw-text-muted)',
          subtle: 'var(--sw-text-subtle)',
          accent: 'var(--sw-accent)',
          'accent-hover': 'var(--sw-accent-hover)',
          'accent-soft': 'var(--sw-accent-soft)',
          'accent-border': 'var(--sw-accent-border)',
          'on-accent': 'var(--sw-on-accent)',
          income: 'var(--sw-income)',
          'income-bg': 'var(--sw-income-bg)',
          expense: 'var(--sw-expense)',
          'expense-bg': 'var(--sw-expense-bg)',
          warning: 'var(--sw-warning)',
          'warning-bg': 'var(--sw-warning-bg)',
          transfer: 'var(--sw-transfer)',
          'transfer-bg': 'var(--sw-transfer-bg)',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'sans-serif'],
        money: ['"Outfit"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 1px 2px 0 rgba(15, 26, 23, 0.04), 0 1px 3px 0 rgba(15, 26, 23, 0.03)',
        'soft-md': '0 8px 24px -6px rgba(15, 26, 23, 0.06), 0 2px 8px -2px rgba(15, 26, 23, 0.03)',
        'soft-xl': '0 22px 48px -12px rgba(15, 26, 23, 0.10), 0 8px 20px -6px rgba(15, 26, 23, 0.05)',
        'vault': '0 24px 54px -14px rgba(6, 42, 34, 0.42), 0 8px 20px -8px rgba(6, 42, 34, 0.25)',
        'glow-emerald': '0 14px 32px -8px rgba(11, 110, 87, 0.35)',
        'glow-brand': '0 14px 32px -8px rgba(11, 110, 87, 0.32)',
        'inner-light': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.85)',
        'inner-dark': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.07)',
        'sw-card': 'var(--sw-shadow-card)',
        'sw-elevated': 'var(--sw-shadow-elevated)',
        'sw-modal': 'var(--sw-shadow-modal)',
        'sw-rim': 'var(--sw-rim-top)',
      },
      borderRadius: {
        '2xl': '1.125rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'modal-pop': {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(4px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(0.75rem)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'reveal-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out both',
        'modal-pop': 'modal-pop 0.22s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-up': 'slide-up 0.26s cubic-bezier(0.22, 1, 0.36, 1) both',
        'reveal-in': 'reveal-in 0.36s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
}
