/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#0a1f14',
          900: '#102e1e',
          800: '#17422b',
          700: '#1f5739',
          600: '#296e49',
        },
        limeaccent: {
          400: '#a3e635',
          500: '#84cc16',
          600: '#65a30d',
        },
        cream: {
          50: '#fbfaf6',
          100: '#f5f3ea',
          200: '#eae5d5',
        }
      }
    },
  },
  plugins: [],
}
