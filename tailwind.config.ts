import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#800020',
          light: '#9C0028',
          dark: '#600018',
          50:  '#FFF0F3',
          100: '#FFD6DF',
          900: '#3D0010',
        },
        gold: {
          DEFAULT: '#C9A84C',
          light: '#E8D5A3',
          dark:  '#A88A3A',
          50:    '#FFFBF0',
          100:   '#FFF3CC',
        },
        cream: {
          DEFAULT: '#FDF8F3',
          dark:    '#F5EDE0',
        },
        maroon: '#800020',
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        sans:  ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-up':    'fadeUp 0.7s ease-out forwards',
        'fade-in':    'fadeIn 0.7s ease-out forwards',
        'fade-down':  'fadeDown 0.7s ease-out forwards',
        'slide-right':'slideRight 0.7s ease-out forwards',
        'slide-left': 'slideLeft 0.7s ease-out forwards',
        'float':      'float 4s ease-in-out infinite',
        'shimmer':    'shimmer 2.5s linear infinite',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'spin-slow':  'spin 8s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(32px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeDown: {
          '0%':   { opacity: '0', transform: 'translateY(-32px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideRight: {
          '0%':   { opacity: '0', transform: 'translateX(-40px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideLeft: {
          '0%':   { opacity: '0', transform: 'translateX(40px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201,168,76,0.4)' },
          '50%':      { boxShadow: '0 0 0 12px rgba(201,168,76,0)' },
        },
      },
      backgroundImage: {
        'gradient-luxury':   'linear-gradient(135deg, #800020 0%, #1C0A0A 60%, #800020 100%)',
        'gradient-gold':     'linear-gradient(135deg, #C9A84C, #E8D5A3, #C9A84C)',
        'gradient-hero':     'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(128,0,32,0.35) 50%, rgba(0,0,0,0.75) 100%)',
      },
      boxShadow: {
        'luxury':     '0 25px 60px -12px rgba(128,0,32,0.25)',
        'gold':       '0 10px 40px -8px rgba(201,168,76,0.4)',
        'card':       '0 4px 24px rgba(0,0,0,0.08)',
        'card-hover': '0 20px 60px rgba(128,0,32,0.15)',
      },
    },
  },
  plugins: [],
}

export default config
