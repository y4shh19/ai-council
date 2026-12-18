import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        chamber: {
          bg: "#0B0E14",
          panel: "#12161F",
          panelRaised: "#171C27",
          line: "#232A38",
          text: "#E9E6DE",
          muted: "#8B93A3",
        },
        brass: {
          DEFAULT: "#C9A15A",
          soft: "#E4C888",
          dim: "#8A703E",
        },
        seat: {
          gemini: "#5B8DBE",
          groq: "#D08C3E",
          mistral: "#A8433D",
        },
        signal: {
          error: "#B8543E",
          ok: "#6B9080",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        seat: "0 0 0 1px rgba(255,255,255,0.04), 0 20px 40px -20px rgba(0,0,0,0.6)",
        glow: "0 0 0 1px rgba(201,161,90,0.4), 0 0 40px -4px rgba(201,161,90,0.35)",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "0.9" },
        },
        riseIn: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        sealDrop: {
          "0%": { opacity: "0", transform: "scale(0.85) translateY(-10px)" },
          "60%": { opacity: "1", transform: "scale(1.03) translateY(0)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
      },
      animation: {
        pulseGlow: "pulseGlow 1.8s ease-in-out infinite",
        riseIn: "riseIn 0.4s ease-out both",
        sealDrop: "sealDrop 0.5s cubic-bezier(0.2,0.8,0.2,1) both",
      },
    },
  },
  plugins: [],
};

export default config;
