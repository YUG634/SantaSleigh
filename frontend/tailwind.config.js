/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#070D1F',
          900: '#0B132B',
          800: '#1C2541',
          700: '#263B57',
        },
        lantern: {
          gold: '#FFD166',
          champagne: '#E6BC78',
          amber: '#FB8500',
        },
        parchment: {
          snow: '#F8F7F1',
          DEFAULT: '#F4E8D2',
          ice: '#DCECF5',
          oak: '#987054',
        },
        wood: {
          dark: '#2A160B',
          cedar: '#4A2C2A',
          oak: '#987054',
          plank: '#6F4518',
        },
        festive: {
          red: '#D62828',
          rose: '#C96C68',
          green: '#2D6A4F',
          pine: '#456957',
        },
      },
      fontFamily: {
        serif: ['"Cinzel"', '"Fraunces"', 'serif'],
        display: ['"Fraunces"', '"Cinzel"', 'serif'],
        ui: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        rpg: '0 14px 36px rgba(5, 9, 22, 0.55), 0 4px 12px rgba(0, 0, 0, 0.35)',
        'rpg-sm': '0 6px 18px rgba(5, 9, 22, 0.38)',
        goldglow: '0 0 28px rgba(255, 209, 102, 0.32)',
      },
    },
  },
  plugins: [],
}
