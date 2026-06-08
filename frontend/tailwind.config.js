/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f4f9f4',
          100: '#e7f3e8',
          200: '#c3e2c6',
          300: '#9ecfa2',
          400: '#56aa5f',
          500: '#2d6a4f', // Agricultural Forest Green
          600: '#1b4332', // Deep Forest Green
          700: '#143024',
          800: '#0d2018',
          900: '#050f0c',
        },
        accent: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#d97706', // Harvest Amber
          600: '#b45309',
          700: '#78350f',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
      }
    },
  },
  plugins: [],
}
