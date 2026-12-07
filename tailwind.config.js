/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef3ff',
          100: '#d9e4ff',
          200: '#b3c7ff',
          300: '#8aa6ff',
          400: '#5e83ff',
          500: '#1d55f5',
          600: '#1744c4',
          700: '#123393',
          800: '#0c2262',
          900: '#061131',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};