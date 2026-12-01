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
        brand: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        sts: {
          safe: '#10B981',      // Xanh ngọc an toàn
          warning: '#F59E0B',   // Vàng hổ phách cảnh báo
          danger: '#F43F5E',    // Đỏ hồng vượt mức
        },
        surface: {
          DEFAULT: '#FFFFFF',
          soft: '#F8FAFC',
          muted: '#F1F5F9',
          dark: '#0B0F19',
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
        'soft-sm': '0 2px 8px -2px rgba(15, 23, 42, 0.04), 0 1px 4px -1px rgba(15, 23, 42, 0.02)',
        'soft-md': '0 12px 32px -4px rgba(15, 23, 42, 0.06), 0 4px 12px -2px rgba(15, 23, 42, 0.03)',
        'soft-xl': '0 24px 48px -12px rgba(15, 23, 42, 0.08), 0 8px 24px -4px rgba(15, 23, 42, 0.04)',
        'glow-emerald': '0 16px 36px -8px rgba(16, 185, 129, 0.32)',
        'glow-brand': '0 16px 36px -8px rgba(5, 150, 105, 0.32)',
        'inner-light': 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.7)',
        'inner-dark': 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.1)',
        'sw-card': 'var(--sw-shadow-card)',
        'sw-elevated': 'var(--sw-shadow-elevated)',
        'sw-modal': 'var(--sw-shadow-modal)',
        'sw-rim': 'var(--sw-rim-top)',
      },
      borderRadius: {
        '3xl': '1.75rem',
        '4xl': '2.25rem',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'modal-pop': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(1rem)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out both',
        'modal-pop': 'modal-pop 0.2s cubic-bezier(0.32, 0.72, 0, 1) both',
        'slide-up': 'slide-up 0.25s cubic-bezier(0.32, 0.72, 0, 1) both',
      },
    },
  },
  plugins: [],
}
