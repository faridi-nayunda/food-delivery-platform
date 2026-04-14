import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brown: {
          900: "#3D1F0A",
          800: "#5C3A1E",
          700: "#7A5432",
          600: "#986F46",
          500: "#B6895A",
        },
        gold: {
          500: "#D4821A",
          400: "#E09B3A",
          300: "#EBB45A",
          200: "#F5CD7A",
          100: "#FDE69A",
        },
        cream: "#FAF5EE",
        offWhite: "#F5F0EB",
        success: "#22C55E",
        warning: "#F59E0B",
        error: "#EF4444",
        info: "#3B82F6",
      },
      fontFamily: {
        heading: ["var(--font-plus-jakarta)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(30px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "count-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-20px)" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(212, 130, 26, 0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(212, 130, 26, 0.6)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          from: { transform: "translateX(-50%)" },
          to: { transform: "translateX(0)" },
        },
        gradient: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "border-beam": {
          "0%": { "--start": "0" } as Record<string, string>,
          "100%": { "--start": "100" } as Record<string, string>,
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "aurora-1": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(30px, -20px) scale(1.1)" },
          "66%": { transform: "translate(-20px, 20px) scale(0.9)" },
        },
        "aurora-2": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(-30px, 20px) scale(1.15)" },
          "66%": { transform: "translate(20px, -10px) scale(0.95)" },
        },
        "aurora-3": {
          "0%, 100%": { transform: "translate(0, 0) scale(1.05)" },
          "33%": { transform: "translate(20px, 20px) scale(0.95)" },
          "66%": { transform: "translate(-10px, -30px) scale(1.1)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.6s ease-out forwards",
        "slide-up": "slide-up 0.6s ease-out forwards",
        "slide-in-right": "slide-in-right 0.6s ease-out forwards",
        "count-up": "count-up 0.4s ease-out forwards",
        float: "float 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        marquee: "marquee var(--duration, 25s) linear infinite",
        "marquee-reverse":
          "marquee-reverse var(--duration, 25s) linear infinite",
        gradient: "gradient 4s ease infinite",
        "border-beam": "border-beam calc(var(--duration, 15) * 1s) linear infinite",
        shimmer: "shimmer 2s linear infinite",
        "aurora-1": "aurora-1 8s ease-in-out infinite",
        "aurora-2": "aurora-2 10s ease-in-out infinite",
        "aurora-3": "aurora-3 12s ease-in-out infinite",
        "spin-slow": "spin-slow 20s linear infinite",
      },
      boxShadow: {
        "hover-lift":
          "0 20px 40px -12px rgba(61, 31, 10, 0.15), 0 8px 16px -8px rgba(61, 31, 10, 0.1)",
        "card-default":
          "0 4px 6px -1px rgba(61, 31, 10, 0.07), 0 2px 4px -2px rgba(61, 31, 10, 0.05)",
        "gold-glow": "0 0 30px rgba(212, 130, 26, 0.4)",
        "gold-glow-lg": "0 0 60px rgba(212, 130, 26, 0.5)",
        "inner-glow": "inset 0 0 30px rgba(212, 130, 26, 0.1)",
        dramatic:
          "0 25px 50px -12px rgba(61, 31, 10, 0.25), 0 12px 24px -8px rgba(61, 31, 10, 0.15)",
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #D4821A, #E09B3A)",
        "gold-gradient-hover": "linear-gradient(135deg, #E09B3A, #EBB45A)",
        "brown-gradient": "linear-gradient(135deg, #3D1F0A, #7A5432)",
        "hero-gradient":
          "linear-gradient(160deg, #3D1F0A 0%, #5C3A1E 40%, #7A5432 100%)",
        "mesh-gradient":
          "radial-gradient(at 40% 20%, rgba(212,130,26,0.08) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(61,31,10,0.06) 0px, transparent 50%), radial-gradient(at 0% 50%, rgba(212,130,26,0.05) 0px, transparent 50%)",
        "grid-pattern":
          "linear-gradient(to right, rgba(61,31,10,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(61,31,10,0.04) 1px, transparent 1px)",
      },
      backgroundSize: {
        "300%": "300% 300%",
        grid: "48px 48px",
      },
    },
  },
  plugins: [],
};

export default config;
