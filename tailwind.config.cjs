/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Surfaces, darkest to lightest: a deep navy family.
        // Values from design/VISTA_UI_SPEC.md §0 (panel language).
        canvas: '#060912',
        sidebar: '#070c15',
        panel: '#0b1424',
        raised: '#111826',
        elevated: '#172032',
        line: {
          DEFAULT: 'rgb(120 150 200 / 0.10)',
          panel: 'rgb(120 150 200 / 0.14)',
          strong: 'rgb(120 150 200 / 0.18)',
        },
        ink: {
          DEFAULT: '#e6edf7',
          muted: '#9aa7bb',
          // 4.6:1 on canvas - still readable at 11px.
          faint: '#6b7a90',
        },
        // The HUD accent: cyan. Active navigation, highlights and live state.
        accent: {
          DEFAULT: '#22d3ee',
          soft: '#67e8f9',
          deep: '#0e7490',
        },
        // Primary actions: blue.
        primary: {
          DEFAULT: '#2f6fed',
          soft: '#4a85f5',
        },
        // AI-generated content carries its own hue so it is never mistaken
        // for scanner evidence. Functional, not decorative.
        ai: {
          DEFAULT: '#8b7bff',
          soft: '#b4a8fb',
        },
        // Severity: conventional order.
        sev: {
          critical: '#f0506e',
          high: '#f08a3c',
          medium: '#e6c040',
          low: '#3d8bfd',
          info: '#7d8aa0',
          unclassified: '#9aa0ac',
        },
        ok: '#2ecc8f',
        warn: '#f5b942',
        bad: '#f0506e',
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
        glow: '0 0 0 1px rgb(34 211 238 / 0.35), 0 0 26px -8px rgb(34 211 238 / 0.5)',
        'glow-ai': '0 0 0 1px rgb(139 124 246 / 0.35), 0 0 24px -8px rgb(139 124 246 / 0.45)',
        'glow-primary': '0 0 0 1px rgb(255 255 255 / 0.08) inset, 0 6px 20px -8px rgb(47 111 237 / 0.8)',
        'inset-accent': 'inset 2px 0 0 0 #22d3ee',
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
