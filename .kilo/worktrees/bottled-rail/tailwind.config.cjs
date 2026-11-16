/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#050a14',
          deep: '#03070f',
          raised: '#080c14',
        },
        surface: {
          DEFAULT: 'rgb(11 16 26 / <alpha-value>)',
          1: '#0a0f19',
          2: '#0e1421',
          3: '#131b2b',
          4: '#182235',
        },
        hairline: {
          DEFAULT: 'rgb(38 52 74 / <alpha-value>)',
          soft: 'rgb(30 42 62 / <alpha-value>)',
          strong: 'rgb(54 74 104 / <alpha-value>)',
        },
        ink: {
          DEFAULT: '#e8eef8',
          muted: '#8fa1bd',
          faint: '#5d6e8c',
          dim: '#41506a',
        },
        accent: {
          DEFAULT: '#22d3ee',
          soft: '#67e8f9',
          deep: '#0891b2',
          blue: '#3b82f6',
          indigo: '#6366f1',
        },
        sev: {
          // Ordinal status scale, validated against the #0a0f19 chart surface:
          // CVD separation, normal-vision separation and contrast all clear.
          // Lightness deliberately rises with the warm steps — severity is an
          // ordered, always-labelled status scale, not a categorical series set.
          critical: '#ff5c78',
          high: '#ff9a3c',
          medium: '#ffe066',
          low: '#63a8ff',
          info: '#8296b4',
        },
        state: {
          ok: '#2ee6a8',
          warn: '#f5c542',
          bad: '#ff4767',
          idle: '#5d6e8c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Inter Variable', 'Segoe UI Variable Text', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Cascadia Mono', 'SFMono-Regular', 'Consolas', 'Liberation Mono', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.02em' }],
      },
      borderRadius: {
        card: '10px',
        panel: '12px',
      },
      boxShadow: {
        panel: '0 1px 0 0 rgb(255 255 255 / 0.03) inset, 0 16px 40px -24px rgb(0 0 0 / 0.9)',
        lift: '0 24px 60px -28px rgb(0 0 0 / 0.95), 0 0 0 1px rgb(56 78 110 / 0.35)',
        glow: '0 0 0 1px rgb(34 211 238 / 0.28), 0 0 24px -6px rgb(34 211 238 / 0.35)',
        inset: 'inset 0 1px 0 0 rgb(255 255 255 / 0.04)',
      },
      transitionTimingFunction: {
        swift: 'cubic-bezier(0.22, 1, 0.36, 1)',
        precise: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.97)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'slide-left': {
          from: { transform: 'translateX(24px)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.85)', opacity: '0.7' },
          '70%': { transform: 'scale(1.9)', opacity: '0' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        sweep: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(320%)' },
        },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
        'bar-flow': {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
      animation: {
        'fade-up': 'fade-up 280ms cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 200ms ease-out both',
        'scale-in': 'scale-in 160ms cubic-bezier(0.22,1,0.36,1) both',
        'slide-left': 'slide-left 240ms cubic-bezier(0.22,1,0.36,1) both',
        'pulse-ring': 'pulse-ring 1.8s cubic-bezier(0.22,1,0.36,1) infinite',
        shimmer: 'shimmer 1.6s infinite',
        sweep: 'sweep 2.2s cubic-bezier(0.4,0,0.2,1) infinite',
        'spin-slow': 'spin-slow 9s linear infinite',
        'bar-flow': 'bar-flow 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};
