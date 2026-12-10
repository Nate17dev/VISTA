/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Every colour is a theme token (src/styles.css): dark and light share these names.
      colors: {
        canvas: 'rgb(var(--c-canvas) / <alpha-value>)',
        sidebar: 'rgb(var(--c-sidebar) / <alpha-value>)',
        panel: 'rgb(var(--c-panel) / <alpha-value>)',
        raised: 'rgb(var(--c-raised) / <alpha-value>)',
        elevated: 'rgb(var(--c-elevated) / <alpha-value>)',
        line: {
          DEFAULT: 'rgb(var(--c-line) / 0.10)',
          panel: 'rgb(var(--c-line) / 0.14)',
          strong: 'rgb(var(--c-line) / 0.2)',
          solid: 'rgb(var(--c-line-solid) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)',
          muted: 'rgb(var(--c-ink-muted) / <alpha-value>)',
          faint: 'rgb(var(--c-ink-faint) / <alpha-value>)',
        },
        // The accent: cyan. Active navigation, highlights and live state.
        accent: {
          DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)',
          soft: 'rgb(var(--c-accent-soft) / <alpha-value>)',
          deep: 'rgb(var(--c-accent-deep) / <alpha-value>)',
        },
        // Primary actions: blue.
        primary: {
          DEFAULT: 'rgb(var(--c-primary) / <alpha-value>)',
          soft: 'rgb(var(--c-primary-soft) / <alpha-value>)',
        },
        // Text on a primary (lime) fill.
        'on-primary': 'rgb(var(--c-on-primary) / <alpha-value>)',
        // AI-generated content carries its own hue so it is never mistaken for scanner evidence.
        ai: {
          DEFAULT: 'rgb(var(--c-ai) / <alpha-value>)',
          soft: 'rgb(var(--c-ai-soft) / <alpha-value>)',
        },
        sev: {
          critical: 'rgb(var(--sev-critical) / <alpha-value>)',
          high: 'rgb(var(--sev-high) / <alpha-value>)',
          medium: 'rgb(var(--sev-medium) / <alpha-value>)',
          low: 'rgb(var(--sev-low) / <alpha-value>)',
          info: 'rgb(var(--sev-info) / <alpha-value>)',
          unclassified: 'rgb(var(--sev-unclassified) / <alpha-value>)',
        },
        ok: 'rgb(var(--c-ok) / <alpha-value>)',
        warn: 'rgb(var(--c-warn) / <alpha-value>)',
        bad: 'rgb(var(--c-bad) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"Geist Variable"', '"Segoe UI Variable Text"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        // Headings and large figures: Plus Jakarta Sans, a geometric face that reads apart from the body.
        display: ['"Plus Jakarta Sans Variable"', '"Geist Variable"', '"Segoe UI Variable Display"', 'system-ui', 'sans-serif'],
        // Sidebar navigation.
        nav: ['"Plus Jakarta Sans Variable"', '"Geist Variable"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        // The VISTA wordmark and the login page: Unbounded, wide and modern.
        brand: ['"Unbounded Variable"', '"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
        // IDs, IPs and figures: the clean sans with even-width digits (see .font-mono in styles.css).
        mono: ['"Geist Variable"', '"Segoe UI Variable Text"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        // Real code, commands and logs keep a true monospace.
        code: ['"Geist Mono Variable"', '"Cascadia Mono"', 'Consolas', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        xl: '0.875rem',
      },
      boxShadow: {
        // Theme-aware: soft and deep in the dark theme, light and diffuse in the light one.
        card: '0 1px 0 0 rgb(var(--c-ink) / 0.04) inset, 0 18px 44px -26px rgb(var(--shadow) / 0.55)',
        pop: '0 28px 70px -28px rgb(var(--shadow) / 0.7), 0 0 0 1px rgb(var(--c-line) / 0.18)',
        glow: '0 0 0 1px rgb(var(--c-accent) / 0.3)',
        'glow-ai': '0 0 0 1px rgb(var(--c-ai) / 0.35), 0 0 24px -8px rgb(var(--c-ai) / 0.45)',
        'glow-primary': '0 6px 16px -8px rgb(var(--c-primary) / 0.6)',
        'inset-accent': 'inset 2px 0 0 0 rgb(var(--c-accent))',
      },
      zIndex: {
        sidebar: '30',
        topbar: '20',
        dock: '60',
        modal: '70',
        palette: '75',
        toast: '80',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        pulse2: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.35' } },
        scanline: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(250%)' } },
        flow: { '0%': { strokeDashoffset: '24' }, '100%': { strokeDashoffset: '0' } },
        ping2: { '0%': { transform: 'scale(1)', opacity: '0.6' }, '80%,100%': { transform: 'scale(2.4)', opacity: '0' } },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
        pulse2: 'pulse2 1.6s ease-in-out infinite',
        scanline: 'scanline 1.8s cubic-bezier(0.4,0,0.2,1) infinite',
        flow: 'flow 1.2s linear infinite',
        ping2: 'ping2 2.2s cubic-bezier(0,0,0.2,1) infinite',
      },
    },
  },
  plugins: [],
};
