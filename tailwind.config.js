/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f6f7f9',
          100: '#eceef2',
          200: '#d4d8e0',
          300: '#aab1bf',
          400: '#7d8597',
          500: '#5b6478',
          600: '#444c5f',
          700: '#363c4d',
          800: '#262b39',
          900: '#171a24',
          950: '#0c0f17',
        },
        sand: {
          50: '#fbf8f3',
          100: '#f5efe4',
          200: '#ecdfc7',
          300: '#dec7a0',
          400: '#cca977',
          500: '#bd905a',
        },
        ember: {
          50: '#fff6ed',
          100: '#ffead0',
          200: '#fed1a1',
          300: '#fdb16a',
          400: '#fb8732',
          500: '#f56a13',
          600: '#e65209',
          700: '#bf3d09',
          800: '#983110',
          900: '#7b2a10',
        },
        navy: {
          50: '#f1f5fb',
          100: '#dfe8f4',
          200: '#c0d4eb',
          300: '#92b6da',
          400: '#5d8fc4',
          500: '#3a72ae',
          600: '#2a5a92',
          700: '#244875',
          800: '#213e62',
          900: '#1f3553',
          950: '#142238',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.12)',
        card: '0 4px 12px -2px rgba(15, 23, 42, 0.08), 0 16px 32px -16px rgba(15, 23, 42, 0.14)',
        lift: '0 12px 32px -12px rgba(15, 23, 42, 0.22)',
        ring: '0 0 0 1px rgba(15, 23, 42, 0.06)',
      },
      backgroundImage: {
        'grid-soft':
          'linear-gradient(to right, rgba(15,23,42,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.05) 1px, transparent 1px)',
        'radial-warm':
          'radial-gradient(circle at 20% 0%, rgba(253, 177, 106, 0.25), transparent 50%), radial-gradient(circle at 80% 20%, rgba(58, 114, 174, 0.18), transparent 55%)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.5s ease-out both',
        shimmer: 'shimmer 1.8s linear infinite',
      },
    },
  },
  plugins: [],
};
