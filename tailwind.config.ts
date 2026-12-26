import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /* DHiS azure — #24A4EA is 500 */
        brand: {
          50: '#EFF8FE',
          100: '#DAEFFC',
          200: '#BCE2FA',
          300: '#8ED0F6',
          400: '#59B8F1',
          500: '#24A4EA',
          600: '#1283C6',
          700: '#0F68A1',
          800: '#115885',
          900: '#13496E',
          950: '#0C2E48',
        },
        /* DHiS navy — #002045 is 900 */
        ink: {
          50: '#F2F6FA',
          100: '#E4EBF3',
          200: '#C7D6E6',
          300: '#9CB5D1',
          400: '#6A8EB6',
          500: '#476E9C',
          600: '#355681',
          700: '#2A4468',
          800: '#1B3157',
          900: '#002045',
          950: '#00152E',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(0 32 69 / 0.04), 0 1px 3px 0 rgb(0 32 69 / 0.06)',
        lift: '0 10px 30px -12px rgb(0 32 69 / 0.25)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in .18s ease-out both',
        'slide-up': 'slide-up .22s cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
};
export default config;
