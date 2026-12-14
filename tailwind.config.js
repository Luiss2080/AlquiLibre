/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // el modo oscuro queda fuera del MVP; evita errores de NativeWind con el tema del sistema
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: { 500: '#0EA5E9', 600: '#2563EB', 800: '#1E3A8A' },
        accent: { 500: '#10B981' },
        warn: { 500: '#F59E0B' },
        danger: { 500: '#EF4444' },
        surface: '#F1F5F9',
        ink: '#0F172A',
      },
      borderRadius: { card: '28px' },
    },
  },
  plugins: [],
};
