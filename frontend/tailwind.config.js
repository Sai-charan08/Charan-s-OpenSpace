export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"]
      },
      colors: {
        ink: "#0f172a",
        mist: "#f8fafc",
        brand: {
          50: "#eef8ff",
          100: "#d9efff",
          500: "#2f8cff",
          600: "#176ce3",
          900: "#0b2559"
        },
        coral: "#ff6b6b",
        mint: "#37d5a7",
        amber: "#f7b955"
      },
      boxShadow: {
        soft: "0 24px 80px rgba(15, 23, 42, 0.12)",
        glow: "0 22px 55px rgba(47, 140, 255, 0.25)"
      }
    }
  },
  plugins: []
};
