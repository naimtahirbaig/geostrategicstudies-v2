/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Meridian palette (burgundy, gold and cream)
        cream: '#F7F3EC',
        parchment: '#EFE8DC',
        ink: '#1B1A17',
        body: '#3E3B35',
        muted: '#5E5A52',
        gold: '#C5A059',
        'gold-light': '#E8CF94',
        'gold-pale': '#F3DFAE',
        bronze: '#7E6029',
        burgundy: '#7A1F2B',
        'burgundy-dark': '#5E1520',
        // kept for the admin panel
        accent: '#7A1F2B',
        'accent-dark': '#5E1520',
        navy: '#1B1A17',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Source Serif 4"', 'Georgia', 'serif'],
        mono: ['"Source Sans 3"', 'Helvetica Neue', 'Arial', 'sans-serif'],
        ui: ['"Source Sans 3"', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      borderRadius: { DEFAULT: '1px' },
    },
  },
  plugins: [],
};
