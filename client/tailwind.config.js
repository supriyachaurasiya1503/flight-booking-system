/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef1ff',
          100: '#e0e4ff',
          200: '#c6caff',
          300: '#a3a8ff',
          400: '#7c7ef9',
          500: '#5e54ef',
          600: '#4c3fd9',
          700: '#3f33b3',
          800: '#352c8f',
          900: '#2e2972',
        },
        cream: '#FBF1DF',
      },
      fontFamily: {
        display: ['"Poppins"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -10px rgba(76, 63, 217, 0.25)',
      },
    },
  },
  plugins: [],
};
