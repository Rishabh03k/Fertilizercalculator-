/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary green ramp (agriculture / Coromandel)
        brand: {
          50: '#f0f9f1',
          100: '#dcf0de',
          200: '#bbe1bf',
          300: '#8ccb93',
          400: '#54ab5e',
          500: '#2f8d3a',
          600: '#20702b',
          700: '#1b5924',
          800: '#174720',
          900: '#133b1d',
          950: '#0a2010',
        },
        // Accent yellow / harvest gold
        gold: {
          50: '#fefce8',
          100: '#fdf8c2',
          200: '#fbef8d',
          300: '#f9e04f',
          400: '#f5cc1a',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12',
        },
        // Secondary earth / soil tones
        earth: {
          50: '#faf6f2',
          100: '#f1e8df',
          200: '#e3d2c2',
          300: '#d0b29a',
          400: '#bb8d6f',
          500: '#a87152',
          600: '#925a44',
          700: '#784838',
          800: '#623c30',
          900: '#52322b',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['Sora', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.04), 0 4px 16px rgba(16,24,40,0.06)',
        'card-hover': '0 8px 28px rgba(16,24,40,0.10)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateX(100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'float': {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'shimmer': {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out',
        'slide-up': 'slide-up 0.5s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
        'toast-in': 'toast-in 0.3s ease-out',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite',
      },
    },
  },
  plugins: [],
};
