/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Kanit', 'sans-serif'],
      },
      colors: {
        brand: {
          dark: '#0C0C0C',
          light: '#D7E2EA',
        }
      }
    },
  },
  plugins: [],
}
