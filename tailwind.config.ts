import type { Config } from "tailwindcss";

const config: Config = {
  // hover: styles apply only on devices that can hover, so a tap on a phone leaves nothing stuck.
  future: { hoverOnlyWhenSupported: true },
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "rgb(var(--rgb-brand-primary) / <alpha-value>)",
          "primary-dark": "rgb(var(--rgb-brand-primary-dark) / <alpha-value>)",
          "primary-light": "rgb(var(--rgb-brand-primary-light) / <alpha-value>)",
          secondary: "rgb(var(--rgb-brand-secondary) / <alpha-value>)",
          "secondary-dark": "rgb(var(--rgb-brand-secondary-dark) / <alpha-value>)",
          "secondary-light": "rgb(var(--rgb-brand-secondary-light) / <alpha-value>)",
          text: "rgb(var(--rgb-text-on-dark) / <alpha-value>)",
        },
        surface: {
          page: "var(--color-surface-page)",
          subtle: "var(--color-surface-subtle)",
          card: "var(--color-surface-card)",
          elevated: "rgb(var(--rgb-surface-elevated) / <alpha-value>)",
        },
        alukas: {
          heading: "var(--color-text-heading)",
          body: "var(--color-text-body)",
          muted: "rgb(var(--rgb-text-muted) / <alpha-value>)",
          border: "var(--color-border)",
          hover: "var(--color-surface-elevated)",
          sale: "#ffa965",
          new: "#58cbe5",
          featured: "#ff554e",
          outofstock: "#a9a9a9",
        },
        goldbar: {
          bg: "#fbf9f0",
          border: "#e8e0c8",
          label: "#8a7a30",
          up: "#16a34a",
          down: "#dc2626",
        },
      },
      fontFamily: {
        sans: ["IRANYekanX", "Tahoma", "Arial", "sans-serif"],
        heading: ["Alibaba", "IRANYekanX", "Tahoma", "sans-serif"],
        "heading-bold": ["AlibabaBold", "Alibaba", "IRANYekanX", "sans-serif"],
      },
      maxWidth: {
        container: "1396px",
      },
    },
  },
  plugins: [],
};

export default config;
