import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cup: {
          accent: "#7CFF45",
          dark: "#111111",
          panel: "#1A1A1A",
          light: "#F9FAFB"
        }
      },
      boxShadow: {
        soft: "0 24px 80px rgba(15, 23, 42, 0.08)",
        accent: "0 18px 44px rgba(124, 255, 69, 0.24)"
      }
    }
  },
  plugins: []
};

export default config;
