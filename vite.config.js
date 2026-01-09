/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Matching the dark navy from your second image template
        'datavista-navy': '#0f172a',
      },
    },
  },
  plugins: [],
}