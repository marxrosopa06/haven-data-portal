import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-oxanium)', 'Oxanium', 'sans-serif'],
        display: ['var(--font-electrolize)', 'Electrolize', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'JetBrains Mono', 'monospace'],
      },
      colors: {
        border: "hsl(var(--sh-border) / <alpha-value>)",
        input: "hsl(var(--sh-input) / <alpha-value>)",
        ring: "hsl(var(--sh-ring) / <alpha-value>)",
        background: "hsl(var(--sh-background) / <alpha-value>)",
        foreground: "hsl(var(--sh-foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--sh-primary) / <alpha-value>)",
          foreground: "hsl(var(--sh-primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--sh-secondary) / <alpha-value>)",
          foreground: "hsl(var(--sh-secondary-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--sh-destructive) / <alpha-value>)",
          foreground: "hsl(var(--sh-destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--sh-muted) / <alpha-value>)",
          foreground: "hsl(var(--sh-muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--sh-accent-tw) / <alpha-value>)",
          foreground: "hsl(var(--sh-accent-tw-foreground) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "hsl(var(--sh-popover) / <alpha-value>)",
          foreground: "hsl(var(--sh-popover-foreground) / <alpha-value>)",
        },
        card: {
          DEFAULT: "hsl(var(--sh-card) / <alpha-value>)",
          foreground: "hsl(var(--sh-card-foreground) / <alpha-value>)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
