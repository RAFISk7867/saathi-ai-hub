/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B1224',
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#4F46E5',
          600: '#1E2952',
          700: '#0F1A36',
          800: '#0B1224',
          900: '#070B18',
          950: '#04060F',
        },
        teal: {
          DEFAULT: '#06B6A4',
          50: '#ECFEFF',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#06B6A4',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        mint: '#D1FAE5',
        skysoft: '#EDE9FE',
        softwhite: '#F7F9FC',
        darkbg: '#070B18',
        accentblue: '#6366F1',
        aurora: '#0EA5E9',
        neutralgray: '#5B677D',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Manrope', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 6px 24px -4px rgba(11, 18, 36, 0.08), 0 2px 10px -2px rgba(99, 102, 241, 0.05)',
        glow: '0 10px 36px -6px rgba(6, 182, 164, 0.45), 0 0 20px -4px rgba(99, 102, 241, 0.35)',
        'glow-blue': '0 0 36px -4px rgba(99, 102, 241, 0.4)',
        card: '0 14px 44px -14px rgba(11, 18, 36, 0.1), 0 2px 8px -2px rgba(99, 102, 241, 0.04)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 7.2s ease-in-out 1.4s infinite',
        'aurora-drift': 'auroraDrift 16s ease-in-out infinite',
        'aurora-drift-slow': 'auroraDrift 22s ease-in-out infinite reverse',
        'shimmer': 'shimmer 3.2s linear infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'spin-slow': 'spin 4s linear infinite',
        'spin-reverse-slow': 'spinReverse 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(0.8deg)' },
        },
        auroraDrift: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(28px, -18px) scale(1.08)' },
          '66%': { transform: 'translate(-22px, 16px) scale(0.95)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.06)' },
        },
        spinReverse: {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
      },
    },
  },
  plugins: [],
};
