/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#f4faf9',
          100: '#e6f3f0',
          200: '#d2e9e3',
        },
        navy: {
          900: '#102131',
          800: '#1b3145',
          700: '#2f495e',
          600: '#4b6478',
          500: '#657f92',
        },
        teal: {
          50: '#eaf7f4',
          100: '#d2efe8',
          200: '#a6dfd2',
          300: '#6cc8b7',
          400: '#2eb8a0',
          500: '#139c85',
          600: '#0b7b69',
          700: '#086556',
          800: '#075246',
          900: '#063f36',
        },
        amber: {
          50: '#fef9ec',
          100: '#fbedc8',
          200: '#f5da94',
          300: '#eab85a',
          400: '#d9962b',
          500: '#c27b14',
          600: '#9f620d',
          700: '#7e4c09',
        },
        success: {
          500: '#139c85',
        },
        warning: {
          500: '#c27b14',
        },
        error: {
          500: '#c4413c',
          600: '#a2302c',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        soft: '0 4px 18px -4px rgba(16, 33, 49, 0.08), 0 1px 4px rgba(16, 33, 49, 0.04)',
        card: '0 1px 2px rgba(16, 33, 49, 0.04), 0 4px 12px -4px rgba(16, 33, 49, 0.05)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'float-slow': 'floatSlow 4s ease-in-out infinite',
        'float-delayed': 'floatSlow 4.5s ease-in-out 1.2s infinite',
        'float-reverse': 'floatReverse 4.2s ease-in-out 0.6s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(6px)' },
        },
      },
    },
  },
  plugins: [],
};
