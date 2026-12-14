/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#a00026',
        accent: '#efc147',
        dark: '#3d0011',
        white: '#ffffff',
        primaryLight: '#f7d6de',
        accentLight: '#fdf3d0',
      },
    },
  },
  plugins: [],
}
