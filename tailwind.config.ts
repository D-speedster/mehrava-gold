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
        brand: {
          primary: "var(--color-brand-primary)",
          "primary-dark": "var(--color-brand-primary-dark)",
          "primary-light": "var(--color-brand-primary-light)",
          secondary: "var(--color-brand-secondary)",
          "secondary-dark": "var(--color-brand-secondary-dark)",
          "secondary-light": "var(--color-brand-secondary-light)",
          text: "var(--color-text-on-dark)",
        },
        surface: {
          page: "var(--color-surface-page)",
          subtle: "var(--color-surface-subtle)",
          card: "var(--color-surface-card)",
          elevated: "var(--color-surface-elevated)",
        },
        alukas: {
          heading: "var(--color-text-heading)",
          body: "var(--color-text-body)",
          muted: "var(--color-text-muted)",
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
