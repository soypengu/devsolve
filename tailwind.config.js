/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#4A90E2',
          DEFAULT: '#2171CC',
          dark: '#1557A0'
        },
        secondary: {
          light: '#F5F7FA',
          DEFAULT: '#E4E7EB',
          dark: '#C5CCD6'
        },
        success: {
          light: '#D1FAE5',
          DEFAULT: '#059669',
          dark: '#047857'
        }
      }
    },
  },
  plugins: [],
}