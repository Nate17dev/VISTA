/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Surfaces, darkest to lightest: a warm-neutral charcoal family.
        canvas: '#09090a',
        panel: '#101012',
        raised: '#16161a',
        elevated: '#1d1d22',
        line: {
          DEFAULT: 'rgb(255 255 255 / 0.07)',
          strong: 'rgb(255 255 255 / 0.12)',
        },
        ink: {
          DEFAULT: '#ededef',
          muted: '#a8a8b2',
          // 4.6:1 on canvas - still readable at 11px.
          faint: '#7d7d88',
        },
        // The one accent: security orange. Interactive chrome and live state.
        accent: {
          DEFAULT: '#f0682a',
          soft: '#ff9361',
          deep: '#a8441a',
        },
        // AI-generated content carries its own hue so it is never mistaken
        // for scanner evidence. Functional, not decorative.
        ai: {
          DEFAULT: '#9d8cf0',
          soft: '#c4b9f8',
        },
        // Severity: conventional order, tuned so "high" is amber, not the accent.
        sev: {
          critical: '#ff4d6a',
          high: '#f5a524',
          medium: '#e6cf4a',
          low: '#5ea2ff',
          info: '#8a94a6',
          unclassified: '#a99f8c',
        },
        ok: '#3ecf8e',
        warn: '#f5c451',
        bad: '#ff5c5c',
      },
      fontFamily: {
        sans: ['"Geist Variable"', '"Segoe UI Variable Text"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        display: ['"Geist Variable"', '"Segoe UI Variable Display"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono Variable"', '"Cascadia Mono"', 'Consolas', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        xl: '0.875rem',
      },
      boxShadow: {
        // Shadows tinted with the canvas hue; one light source from above.
        card: '0 1px 0 0 rgb(255 255 255 / 0.04) inset, 0 16px 40px -24px rgb(0 0 0 / 0.9)',
        pop: '0 28px 70px -28px rgb(0 0 0 / 0.95), 0 0 0 1px rgb(255 255 255 / 0.1)',
        glow: '0 0 0 1px rgb(240 104 42 / 0.35), 0 0 26px -8px rgb(240 104 42 / 0.5)',
        'glow-ai': '0 0 0 1px rgb(157 140 240 / 0.35), 0 0 24px -8px rgb(157 140 240 / 0.45)',
        'inset-accent': 'inset 2px 0 0 0 #f0682a',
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
