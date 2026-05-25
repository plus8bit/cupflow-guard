import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cup: {
          green: "#4ade80",
          lime: "#d9f99d",
          dark: "#050807",
          panel: "rgba(9, 16, 13, 0.76)"
        }
      }
    }
  },
  plugins: []
};

export default config;

