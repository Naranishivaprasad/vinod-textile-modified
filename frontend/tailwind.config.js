/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        gold:   { DEFAULT: "#C9952A", light: "#E8B84B", dark: "#A67C1E" },
        navy:   { DEFAULT: "#1a1a2e", 2: "#16213e", 3: "#0f3460" },
        ivory:  { DEFAULT: "#FAF7F2", 2: "#F0EBE1" },
        rust:   "#C0392B",
        sage:   "#5D7A61",
        primary: "#C9952A",
        royal:   "#FAF7F2",
      },
      fontFamily: {
        display: ["'Cormorant Garamond'", "serif"],
        body:    ["'Outfit'", "sans-serif"],
      },
      animation: {
        "fade-in":  "fadeIn 0.4s ease forwards",
        "slide-up": "slideUp 0.4s ease forwards",
        shimmer:    "shimmer 1.5s infinite",
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: "translateY(18px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
    },
  },
  plugins: [],
};
