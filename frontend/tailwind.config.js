/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        grid: {
          dark: "#0a0f1d",
          card: "#111827",
          border: "#1f293d",
          accent: "#3b82f6",
          solar: "#f59e0b",
          green: "#10b981",
          red: "#ef4444",
          purple: "#8b5cf6",
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
