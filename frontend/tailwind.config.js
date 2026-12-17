/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        batman: {
          900: '#050505',
          800: '#111111',
          gold: '#D4AF37',
        }
      }
    },
  },
  plugins: [],
}
