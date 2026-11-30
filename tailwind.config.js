/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    borderRadius: { none: '0', full: '9999px' },
    boxShadow: { none: 'none' },
    extend: {
      colors: {
        // Cosmic purple and sunset orange.
        ink: { 0: '#0B1026', 1: '#151A37' },
        paper: { DEFAULT: '#F6EFF0', dim: '#A9A3C9' },
        rule: 'rgba(196,181,253,0.2)',
        sun: { DEFAULT: '#FB923C', deep: '#EA580C', rose: '#FB7185' },
        violet: { DEFAULT: '#7C3AED', soft: '#A78BFA' },
      },
      fontFamily: {
        serif: ['"Bodoni Moda"', 'Didot', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Schibsted Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        caption: ['13px', '1.4'],
        ui: ['15px', '1.45'],
        body: ['18px', '1.6'],
        lede: ['24px', '1.35'],
        h3: ['40px', '1.05'],
        h2: ['72px', '0.95'],
        h1: ['112px', '0.9'],
      },
      transitionTimingFunction: { atlas: 'cubic-bezier(.2,.7,.2,1)' },
      maxWidth: { measure: '64ch' },
    },
  },
  plugins: [],
}
