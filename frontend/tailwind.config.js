/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#168447',
          dark: '#116638',
          light: '#1a9e55',
        },
        brand: {
          bg: '#F5F7F8',
          border: '#E2E8F0',
          text: '#243047',
          muted: '#64748B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    }
  },
  plugins: []
}
