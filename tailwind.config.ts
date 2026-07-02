import type { Config } from "tailwindcss";

/**
 * TwoGether design system — warm, intimate, dusk-toned.
 * Colors are driven by CSS variables (see globals.css) so we can theme
 * light/dark without duplicating the palette. Fonts are wired to the
 * next/font CSS variables set in app/layout.tsx.
 */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Semantic tokens -> CSS vars (rgb channels, so /opacity works)
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        "surface-raised": "rgb(var(--surface-raised) / <alpha-value>)",
        border: "rgb(var(--border) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        // Brand — warm coral / blush / soft plum
        blush: {
          50: "rgb(var(--blush-50) / <alpha-value>)",
          100: "rgb(var(--blush-100) / <alpha-value>)",
          300: "rgb(var(--blush-300) / <alpha-value>)",
          500: "rgb(var(--blush-500) / <alpha-value>)",
          600: "rgb(var(--blush-600) / <alpha-value>)",
          700: "rgb(var(--blush-700) / <alpha-value>)",
        },
        plum: {
          500: "rgb(var(--plum-500) / <alpha-value>)",
          700: "rgb(var(--plum-700) / <alpha-value>)",
          900: "rgb(var(--plum-900) / <alpha-value>)",
        },
        peach: "rgb(var(--peach) / <alpha-value>)",
      },
      fontFamily: {
        // Display serif for warmth (Fraunces), clean sans for chrome (Plus Jakarta Sans)
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgb(var(--plum-900) / 0.35)",
        glow: "0 0 40px -8px rgb(var(--blush-500) / 0.55)",
        tile: "0 8px 32px -12px rgb(0 0 0 / 0.45)",
      },
      backgroundImage: {
        "dusk-gradient":
          "radial-gradient(120% 120% at 50% 0%, rgb(var(--blush-500) / 0.28) 0%, rgb(var(--plum-900) / 0) 45%), linear-gradient(180deg, rgb(var(--plum-900)) 0%, rgb(var(--bg)) 100%)",
      },
      keyframes: {
        "pop-in": {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "70%": { transform: "scale(1.08)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
      },
      animation: {
        "pop-in": "pop-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
