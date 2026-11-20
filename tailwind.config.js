/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./app.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        luxury: {
          ivory: '#FAF8F5',
          cream: '#F4EFEA',
          champagne: '#E8DFD8',
          charcoal: '#121212',
          noir: '#0A0A0A',
          muted: '#8C8985',
          cardDark: '#161616',
          gold: '#D4AF37',
          goldLight: '#E5C467',
          goldDark: '#997F25',
          bronze: '#8C7853',
          borderDark: '#262626',
          borderLight: '#E8E4DD'
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Playfair Display', 'serif'],
        sans: ['Montserrat', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'serif'],
        script: ['"Pinyon Script"', 'cursive']
      },
      aspectRatio: {
        'golden': '1.618 / 1',
        'golden-v': '1 / 1.618',
        'editorial': '4 / 5',
        'cinematic': '21 / 9',
        'cinema': '16 / 9'
      }
    },
  },
  plugins: [],
}
