import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Derivados del logotipo SEINSEG: azul marino profundo, negro carbón y el sol amarillo.
        navy: {
          50: "#eef1ff",
          100: "#d9defb",
          300: "#8d97d8",
          500: "#3a46a8",
          700: "#141c5c",
          800: "#0b1238",
          900: "#070b22",
          950: "#03050d",
        },
        charcoal: { 800: "#14161c", 900: "#0c0d11", 950: "#07080b" },
        sun: { DEFAULT: "#efe04a", soft: "#e9dc7a", deep: "#c9b62a" },
        signal: "#5b6cff",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      fontSize: {
        "display-xl": ["clamp(2.75rem, 7.2vw, 7.5rem)", { lineHeight: "0.95", letterSpacing: "-0.035em" }],
        "display-lg": ["clamp(2.4rem, 5.4vw, 5.25rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
        "display-md": ["clamp(2rem, 3.8vw, 3.6rem)", { lineHeight: "1.04", letterSpacing: "-0.025em" }],
        eyebrow: ["0.72rem", { lineHeight: "1", letterSpacing: "0.28em" }],
      },
      transitionTimingFunction: { cine: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
} satisfies Config;
