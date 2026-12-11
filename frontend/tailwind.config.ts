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
        obsidian: "#08090C",
        charcoal: "#111318",
        gold: {
          DEFAULT: "#C9A86A",
          light: "#E4C992",
          dark: "#9B7A3E",
        },
        alabaster: "#F5F2EB",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 32px rgba(201, 168, 106, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
