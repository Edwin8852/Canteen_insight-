/** @type {import('tailwindcss').Config} */
import { colors } from './src/constants/colors.js';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: colors.primary,
        secondary: colors.secondary,
        accent: colors.accent,
        background: colors.background,
        surface: colors.surface,
        card: colors.card,
        beige: colors.beige,
        orangeDark: colors.orangeDark,
        text: colors.text,
        textLight: colors.textLight,
        border: colors.border,
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
