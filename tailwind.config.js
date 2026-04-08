/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        headline: ['Inter', 'sans-serif'], 
        body: ['Inter', 'sans-serif'],
        label: ['Manrope', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
