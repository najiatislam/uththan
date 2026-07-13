/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        green: {
          primary: '#1A6B4A',
          dark: '#0F4430',
          light: '#E3F4EC',
        },
        amber: {
          primary: '#C96A18',
          light: '#FDF0E3',
        },
      },
      fontFamily: {
        bangla: ['Hind Siliguri', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
