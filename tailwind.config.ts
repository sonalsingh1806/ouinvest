import tailwindcssAnimate from "tailwindcss-animate";
import tailwindcssTypography from "@tailwindcss/typography";

export default {
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{html,js,ts,jsx,tsx}",
    "app/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
  ],
  corePlugins: { preflight: true },
  theme: {
    extend: {
      colors: {
        black: "var(--black)",
        "dark-blue": "var(--dark-blue)",
        "grid-light-blue": "var(--grid-light-blue)",
        "light-blue": "var(--light-blue)",
        "light-gray": "var(--light-gray)",
        "light-themeborder-and-dividerborder-and-divider":
          "var(--light-themeborder-and-dividerborder-and-divider)",
        "slate-100": "var(--slate-100)",
        "slate-400": "var(--slate-400)",
        "slate-500": "var(--slate-500)",
        "slate-700": "var(--slate-700)",
        "slate-900": "var(--slate-900)",
        "stroke-light-blue": "var(--stroke-light-blue)",
        "system-colorsgreen-400": "var(--system-colorsgreen-400)",
        white: "var(--white)",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        "app-body-large-lowercase":
          "var(--app-body-large-lowercase-font-family)",
        "app-body-large-uppercase":
          "var(--app-body-large-uppercase-font-family)",
        "app-title-medium-lowercase":
          "var(--app-title-medium-lowercase-font-family)",
        "app-title-medium-uppercase":
          "var(--app-title-medium-uppercase-font-family)",
        "app-title-small-lowercase":
          "var(--app-title-small-lowercase-font-family)",
        "body-medium": "var(--body-medium-font-family)",
        "component-button": "var(--component-button-font-family)",
        "component-label-500": "var(--component-label-500-font-family)",
        detail: "var(--detail-font-family)",
        "headings-large": "var(--headings-large-font-family)",
        "p-ui": "var(--p-ui-font-family)",
        "subtle-medium": "var(--subtle-medium-font-family)",
        "text-2xl-font-bold": "var(--text-2xl-font-bold-font-family)",
        "text-base-semi-bold": "var(--text-base-semi-bold-font-family)",
        "text-extra-small-uppercase":
          "var(--text-extra-small-uppercase-font-family)",
        "text-lg-font-semibold": "var(--text-lg-font-semibold-font-family)",
        "text-regular-normal": "var(--text-regular-normal-font-family)",
        "text-single-200-medium": "var(--text-single-200-medium-font-family)",
        "text-sm-font-regular": "var(--text-sm-font-regular-font-family)",
        "text-sm-regular": "var(--text-sm-regular-font-family)",
        "text-sm-semi-bold": "var(--text-sm-semi-bold-font-family)",
        "text-small": "var(--text-small-font-family)",
        "text-small-500": "var(--text-small-500-font-family)",
        "text-xs-font-normal": "var(--text-xs-font-normal-font-family)",
        "text-xs-font-semibold": "var(--text-xs-font-semibold-font-family)",
        "text-xs-medium": "var(--text-xs-medium-font-family)",
        "text-xs-regular": "var(--text-xs-regular-font-family)",
        sans: [
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      boxShadow: {
        "box-shadow-shadow-sm": "var(--box-shadow-shadow-sm)",
        shadow: "var(--shadow)",
        "shadow-small": "var(--shadow-small)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
    container: { center: true, padding: "2rem", screens: { "2xl": "1400px" } },
  },
  plugins: [tailwindcssAnimate, tailwindcssTypography],
  darkMode: ["class"],
};
