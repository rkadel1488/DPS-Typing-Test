/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        house: {
          pollux: '#2563eb', // blue
          sargas: '#16a34a', // green
          sirius: '#dc2626', // red
          deneb: '#ca8a04', // yellow
        },
      },
    },
  },
  plugins: [],
};
