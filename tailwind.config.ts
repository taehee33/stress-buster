import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Avenir Next"', '"Trebuchet MS"', "Verdana", "sans-serif"],
        body: ['"Avenir Next"', '"Trebuchet MS"', "Verdana", "sans-serif"],
      },
      boxShadow: {
        panel: "0 18px 48px rgba(24, 38, 54, 0.2)",
      },
    },
  },
  plugins: [],
} satisfies Config;
