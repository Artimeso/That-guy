/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/index.html', './src/renderer/src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        slime: {
          blue: '#82d2ff',
          pink: '#ffb4d2',
          purple: '#b4a0ff'
        }
      }
    }
  },
  plugins: []
}
