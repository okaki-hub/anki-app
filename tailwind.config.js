/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/renderer/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        app: {
          bg: "#0a0e17",
          card: "#111827",
          sidebar: "#0d1220",
          input: "#1a2236",
          border: "#1e293b",
          "border-light": "#334155",
        },
        accent: {
          DEFAULT: "#22d3ee",
          dim: "#0e7490",
        },
        success: {
          DEFAULT: "#34d399",
          dim: "#065f46",
        },
        danger: {
          DEFAULT: "#f87171",
          dim: "#7f1d1d",
        },
        warning: {
          DEFAULT: "#fbbf24",
          dim: "#78350f",
        },
        text: {
          DEFAULT: "#e2e8f0",
          dim: "#64748b",
        },
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "'Fira Code'", "'Source Code Pro'", "monospace"],
        sans: ["'Noto Sans JP'", "'Segoe UI'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
