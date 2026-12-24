import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1.25rem", lg: "2rem" }, screens: { "2xl": "1320px" } },
    extend: {
      colors: {
        graphite: {
          950: "#131416",
          900: "#1B1C1F",
          800: "#25272B",
          700: "#33363B",
          600: "#4A4E55",
          500: "#6B7079",
          400: "#8E939B",
        },
        milk: { 50: "#FBF9F5", 100: "#F6F1E8", 200: "#EDE5D6", 300: "#DFD3BC" },
        gold: { 300: "#E4CD9C", 400: "#D4B47D", 500: "#C29D5F", 600: "#A8844B", 700: "#86683A" },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(19,20,22,0.18)",
        card: "0 2px 6px rgba(19,20,22,0.04), 0 12px 32px -16px rgba(19,20,22,0.22)",
      },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(24px)" }, "100%": { opacity: "1", transform: "none" } },
        "slow-zoom": { "0%": { transform: "scale(1.08)" }, "100%": { transform: "scale(1)" } },
      },
      animation: {
        "fade-up": "fade-up .9s cubic-bezier(.2,.7,.2,1) both",
        "slow-zoom": "slow-zoom 12s ease-out both",
      },
    },
  },
  plugins: [],
} satisfies Config;
