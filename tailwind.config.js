import PrimeUI from "tailwindcss-primeui";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["selector", '[class*="app-dark"]'],
  content: ["./index.html", "./src/**/*.{html,ts}", "./public/**/*.json"],
  plugins: [PrimeUI],
  theme: {
    extend: {
      keyframes: {
        twist: {
          "0%, 100%": { transform: "translateY(-50%) translateX(0)" },
          "50%": { transform: "translateY(-50%) translateX(-100%)" },
        },
        "twist-delay": {
          "0%, 100%": { transform: "translateY(-50%) translateX(0)" },
          "50%": { transform: "translateY(-50%) translateX(100%)" },
        },
      },
      animation: {
        twist: "twist 0.6s infinite ease-in-out",
        "twist-delay": "twist-delay 0.6s infinite ease-in-out",
      },
    },
    screens: {
      sm: "576px",
      md: "768px",
      lg: "992px",
      xl: "1200px",
      "2xl": "1920px",
    },
  },
};
