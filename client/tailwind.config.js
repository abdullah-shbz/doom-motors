/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#D4AF37',
          amber: '#B4942B',
          orange: '#064E3B',
          black: '#0B0D0C',
          red: '#065F46',
          lime: '#94A3B8',
          green: '#064E3B',
          silver: '#CBD5E1',
          gold: '#D4AF37',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};