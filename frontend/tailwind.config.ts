import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", ...defaultTheme.fontFamily.sans],
        display: ["var(--font-jakarta)", ...defaultTheme.fontFamily.sans],
      },
      colors: {
        // Primary -- the logo's purple. 600 is the logo purple itself (#8a55a3)
        // and is the button/link step: 5.4:1 on white, so it passes AA for text.
        brand: {
          50: "#f9f5fb",
          100: "#f2e8f6",
          200: "#e5d1ec",
          300: "#d1afdc",
          400: "#b586c6",
          500: "#9d68b4",
          600: "#8a55a3",
          700: "#72448a",
          800: "#5c3870",
          900: "#4a2f5b",
          950: "#2d1838",
        },
        // Action & urgency -- the logo's orange (400 is the logo orange, #f69f3e).
        // Use 400 and below for fills under dark text; 500 and up are the steps
        // safe for white text (500, the logo's red-orange swoosh, is 5.2:1 on white).
        accent: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#f69f3e",
          500: "#c2410c",
          600: "#a3360b",
          700: "#86300e",
          800: "#6e2a10",
          900: "#5a2410",
          950: "#311005",
        },
        // Text and dark bands -- the logo's navy.
        ink: {
          900: "#100f31",
          800: "#1f1d47",
          700: "#36345e",
        },
        // Surfaces. The shop is mostly white cards, so the page behind them
        // carries a faint brand tint -- white then reads as "raised", not default.
        surface: {
          DEFAULT: "#f8f5fa", // page background
          muted: "#f0e8f4", // banded sections, table headers
          line: "#e3d5ea", // hairlines on tinted ground
        },
      },
      backgroundImage: {
        "brand-flag": "linear-gradient(90deg, #8a55a3 0%, #a96da8 45%, #f69f3e 100%)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float3d: {
          "0%, 100%": { transform: "translateY(0) rotateX(6deg) rotateY(-10deg)" },
          "50%": { transform: "translateY(-14px) rotateX(2deg) rotateY(8deg)" },
        },
        shadowPulse: {
          "0%, 100%": { transform: "scaleX(1)", opacity: "0.35" },
          "50%": { transform: "scaleX(0.8)", opacity: "0.2" },
        },
      },
      animation: {
        marquee: "marquee 22s linear infinite",
        float3d: "float3d 6s ease-in-out infinite",
        "shadow-pulse": "shadowPulse 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
