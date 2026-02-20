/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#d71921",
        secondary: "#1a1a1a",
        accent: "#ffcc00",
      }
    },
  },
  plugins: [],
}
