import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Epilogue", "sans-serif"],
        brand: ["Syne", "sans-serif"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        surface: {
          DEFAULT: "var(--surface)",
          low: "var(--surface-container-low)",
          container: "var(--surface-container)",
          high: "var(--surface-container-high)",
          highest: "var(--surface-container-highest)",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
          deep: "var(--md3-primary)",
          container: "var(--md3-primary-container)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
          accent: "var(--md3-secondary)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        tertiary: "var(--md3-tertiary)",
        outline: {
          DEFAULT: "var(--md3-outline)",
          variant: "var(--md3-outline-variant)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      backdropBlur: {
        xs: "4px",
        sm: "8px",
        md: "20px",
        lg: "32px",
        xl: "64px",
      },
      boxShadow: {
        glass: "0 4px 24px rgba(0,0,0,0.02)",
        "glass-hover": "0 12px 32px rgba(0,0,0,0.04)",
        "glass-strong": "0 8px 32px rgba(31,38,135,0.07)",
        sidebar: "4px 0 24px 0 rgba(0,0,0,0.02)",
        header: "0 8px 32px 0 rgba(31,38,135,0.07)",
        glow: "0 0 20px rgba(0,122,255,0.15)",
        "glow-purple": "0 0 20px rgba(142,47,189,0.15)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease forwards",
        "slide-up": "slideUp 0.4s cubic-bezier(0.4,0,0.2,1) forwards",
        "glow-pulse": "glowPulse 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        glowPulse: {
          "0%,100%": { boxShadow: "0 0 20px rgba(0,122,255,0.10)" },
          "50%": { boxShadow: "0 0 30px rgba(0,122,255,0.25)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
