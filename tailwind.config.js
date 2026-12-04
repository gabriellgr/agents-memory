/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
      },
      colors: {
        term: {
          bg: '#0a0d12',
          card: '#10151f',
          panel: '#0d1117',
          border: '#242c38',
          borderLight: '#323d4e',
          text: '#e6edf3',
          muted: '#8b949e',
          green: '#10b981',
          greenLight: '#34d399',
          amber: '#f59e0b',
          cyan: '#06b6d4',
          red: '#ef4444',
          purple: '#a855f7',
        }
      }
    },
  },
  plugins: [],
}
