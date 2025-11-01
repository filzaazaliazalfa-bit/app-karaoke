// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  // PASTIKAN PATH INI BENAR
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", 
  ],
  theme: {
    extend: {
      // Menambahkan ukuran lebar kustom untuk layout player (70% dan 30%)
      spacing: {
        '7/10': '70%',
        '3/10': '30%',
      }
    },
  },
  plugins: [],
}