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
        lift: "0 24px 60px -20px rgba(19,20,22,0.38)",
        card: "0 2px 6px rgba(19,20,22,0.04), 0 12px 32px -16px rgba(19,20,22,0.22)",
      },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(24px)" }, "100%": { opacity: "1", transform: "none" } },
        page: { "0%": { opacity: "0", transform: "translateY(14px)" }, "100%": { opacity: "1", transform: "none" } },
        pop: { "0%": { transform: "scale(.4)" }, "55%": { transform: "scale(1.25)" }, "100%": { transform: "scale(1)" } },
        ridge: { "0%": { transform: "translateY(36px)", opacity: "0" }, "100%": { transform: "none", opacity: "1" } },
        drift: { "0%": { transform: "scale(1.02)" }, "100%": { transform: "scale(1.12) translate(-1.5%, -1%)" } },
        "slow-zoom": { "0%": { transform: "scale(1.08)" }, "100%": { transform: "scale(1)" } },
      },
      animation: {
        "fade-up": "fade-up .9s cubic-bezier(.2,.7,.2,1) backwards",
        page: "page .55s cubic-bezier(.2,.7,.2,1) backwards",
        pop: "pop .45s cubic-bezier(.2,.7,.2,1) backwards",
        ridge: "ridge 1.4s cubic-bezier(.2,.7,.2,1) backwards",
        drift: "drift 22s ease-in-out infinite alternate",
        "slow-zoom": "slow-zoom 12s ease-out both",
      },
    },
  },
  plugins: [],
} satisfies Config;
