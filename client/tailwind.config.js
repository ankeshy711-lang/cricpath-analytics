/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#040810',
          900: '#0A0F1E',
          800: '#0F1629',
          700: '#151E38',
          600: '#1E2A4A',
        },
        emerald: {
          glow: '#00FF87',
          bright: '#00E676',
          mid: '#00C853',
        },
        violet: {
          brand: '#7C3AED',
          light: '#9F67FF',
        },
        pink: {
          brand: '#EC4899',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'score-pop': 'scorePop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        glow: {
          from: { textShadow: '0 0 10px #00FF87, 0 0 20px #00FF87' },
          to:   { textShadow: '0 0 20px #00FF87, 0 0 40px #00FF87, 0 0 60px #00FF87' },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to:   { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to:   { opacity: 1 },
        },
        scorePop: {
          '0%':   { transform: 'scale(1)' },
          '50%':  { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      backgroundImage: {
        'gradient-brand':    'linear-gradient(135deg, #7C3AED, #EC4899)',
        'gradient-emerald':  'linear-gradient(135deg, #00FF87, #00C853)',
        'gradient-dark':     'linear-gradient(180deg, #0A0F1E 0%, #040810 100%)',
        'gradient-card':     'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(236,72,153,0.05))',
      },
      boxShadow: {
        'glow-emerald': '0 0 20px rgba(0, 255, 135, 0.3)',
        'glow-violet':  '0 0 20px rgba(124, 58, 237, 0.4)',
        'glow-pink':    '0 0 20px rgba(236, 72, 153, 0.3)',
        'card':         '0 8px 32px rgba(0, 0, 0, 0.4)',
        'card-hover':   '0 16px 48px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
};
