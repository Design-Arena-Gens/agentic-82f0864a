/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        neon: {
          pink: '#ff49db',
          blue: '#00e5ff',
          green: '#39ff14',
          purple: '#a855f7',
          yellow: '#f5d90a',
        },
        surface: {
          900: '#0a0b0f',
          800: '#0f1117',
          700: '#131722',
        },
      },
      boxShadow: {
        neon: '0 0 8px rgba(0,229,255,0.6), 0 0 16px rgba(168,85,247,0.4)'
      },
      fontFamily: {
        pixel: ['Press Start 2P', 'monospace']
      }
    },
  },
  plugins: [],
}
