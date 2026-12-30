import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1.25rem", lg: "2rem" }, screens: { "2xl": "1320px" } },
    extend: {
      colors: {
        graphite: { 950: "#0B1020", 900: "#131A2E", 800: "#1C2540", 700: "#2D3753", 600: "#4A5470", 500: "#626C88", 400: "#8E97AE" },
        mist: { 50: "#F7F9FE", 100: "#EDF2FC", 200: "#DCE6FA", 300: "#C2D3F5" },
        brand: { 300: "#A9C4FF", 400: "#7BA2FF", 500: "#2F62F2", 600: "#2451D6", 700: "#1C41B0" },
        sun: "#FFC93C",
      },
      // Мельче 13 px на сайте ничего нет: подписи должны читаться и без очков
      fontSize: { xs: ["13px", "18px"] },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(11,16,32,0.18)",
        lift: "0 24px 60px -20px rgba(11,16,32,0.38)",
        card: "0 2px 6px rgba(11,16,32,0.04), 0 12px 32px -16px rgba(11,16,32,0.22)",
      },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(24px)" }, "100%": { opacity: "1", transform: "none" } },
        page: { "0%": { opacity: "0", transform: "translateY(14px)" }, "100%": { opacity: "1", transform: "none" } },
        pop: { "0%": { transform: "scale(.4)" }, "55%": { transform: "scale(1.25)" }, "100%": { transform: "scale(1)" } },
        ridge: { "0%": { transform: "translateY(36px)", opacity: "0" }, "100%": { transform: "none", opacity: "1" } },
        drift: { "0%": { transform: "scale(1.02)" }, "100%": { transform: "scale(1.12) translate(-1.5%, -1%)" } },
        shake: { "0%,100%": { transform: "none" }, "20%": { transform: "translateX(-8px)" }, "40%": { transform: "translateX(7px)" }, "60%": { transform: "translateX(-5px)" }, "80%": { transform: "translateX(3px)" } },
        sheet: { "0%": { transform: "translateY(100%)" }, "100%": { transform: "none" } },
        drop: { "0%": { opacity: "0", transform: "translateY(-10px) scale(.97)" }, "100%": { opacity: "1", transform: "none" } },
        fade: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        "slow-zoom": { "0%": { transform: "scale(1.08)" }, "100%": { transform: "scale(1)" } },
      },
      animation: {
        "fade-up": "fade-up .9s cubic-bezier(.2,.7,.2,1) backwards",
        page: "page .55s cubic-bezier(.2,.7,.2,1) backwards",
        pop: "pop .45s cubic-bezier(.2,.7,.2,1) backwards",
        ridge: "ridge 1.4s cubic-bezier(.2,.7,.2,1) backwards",
        drift: "drift 22s ease-in-out infinite alternate",
        shake: "shake .45s ease-in-out",
        sheet: "sheet .4s cubic-bezier(.2,.8,.2,1) backwards",
        drop: "drop .28s cubic-bezier(.2,.8,.2,1) backwards",
        fade: "fade .3s ease-out backwards",
        float: "float 5s ease-in-out infinite",
        "slow-zoom": "slow-zoom 12s ease-out both",
      },
    },
  },
  plugins: [],
} satisfies Config;
