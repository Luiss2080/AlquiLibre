/**
 * Tokens de diseño de AlquiLibre (fórmula CrucePass) para NativeWind.
 * Son los mismos valores de src/ui/tokens.ts: cambiar un color es tocar los dos archivos.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  darkMode: 'class', // el modo oscuro queda fuera; evita errores de NativeWind con el tema del sistema
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Nombres en español, iguales a src/ui/tokens.ts
        profundo: '#1E3A8A',
        secundario: '#2563EB',
        primario: '#0EA5E9',
        acento: { DEFAULT: '#10B981', oscuro: '#047857', claro: '#D1FAE5' },
        aviso: { DEFAULT: '#F59E0B', oscuro: '#92400E', claro: '#FEF3C7' },
        peligro: { DEFAULT: '#DC2626', claro: '#FEE2E2' },
        fondo: '#F1F5F9',
        tinta: '#0F172A',
        gris: { DEFAULT: '#64748B', claro: '#94A3B8' },
        linea: '#E2E8F0',
        'celeste-claro': '#E0F2FE',
        'azul-claro': '#DBEAFE',
        // Nombres anteriores (se mantienen para no romper nada)
        brand: { 500: '#0EA5E9', 600: '#2563EB', 800: '#1E3A8A' },
        accent: { 500: '#10B981' },
        warn: { 500: '#F59E0B' },
        danger: { 500: '#EF4444' },
        surface: '#F1F5F9',
        ink: '#0F172A',
      },
      borderRadius: {
        tarjeta: '24px',
        boton: '18px',
        campo: '16px',
        icono: '14px',
        pildora: '999px',
        card: '28px',
      },
      boxShadow: {
        // Sombra de hojas y tarjetas de CrucePass: 0 4 16 tinta al 7 %.
        hoja: '0 4px 16px rgba(15, 23, 42, 0.07)',
        fila: '0 3px 12px rgba(15, 23, 42, 0.06)',
        flotante: '0 6px 16px rgba(15, 23, 42, 0.30)',
      },
      fontSize: {
        nota: ['12.5px', '18px'],
        cuerpo: ['14px', '20px'],
      },
    },
  },
  plugins: [],
};
