/**
 * Tokens de diseño de AlquiLibre (fórmula CrucePass) para NativeWind.
 * Los colores de superficie y texto son variables CSS (global.css): cambian solos con el
 * tema claro u oscuro. Los de marca (degradados, botones) son fijos. Los textos usan
 * tamaños con `--escala-texto`, que ajusta Preferencias › Tamaño de texto.
 * @type {import('tailwindcss').Config}
 */
const v = (nombre) => `rgb(var(--${nombre}) / <alpha-value>)`;
/** Tamaño escalable: `text-13` = 13 px por la escala de texto elegida. */
const px = (n) => `calc(${n}px * var(--escala-texto))`;
const TAMANOS = [10, 10.5, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17, 18, 19, 20, 22, 24, 26, 28, 30, 32, 34, 40, 44];
const INTERLINEAS = [16, 18, 19, 20, 21, 22, 24, 28, 32];

module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Nombres en español, iguales a src/ui/tokens.ts (marca) y src/ui/tema.ts (tema)
        profundo: '#1E3A8A',
        secundario: '#2563EB',
        primario: '#0EA5E9',
        acento: { DEFAULT: '#10B981', oscuro: v('acento-texto'), claro: v('acento-claro') },
        aviso: { DEFAULT: '#F59E0B', oscuro: v('aviso-texto'), claro: v('aviso-claro') },
        peligro: { DEFAULT: '#DC2626', claro: v('peligro-claro'), texto: v('peligro-texto') },
        fondo: v('fondo'),
        superficie: v('superficie'),
        tinta: v('tinta'),
        gris: { DEFAULT: v('gris'), claro: v('gris-claro') },
        linea: v('linea'),
        'celeste-claro': v('celeste-claro'),
        'azul-claro': v('azul-claro'),
        enlace: v('enlace'),
        'marca-texto': v('marca-texto'),
        suave: v('suave'),
        'exito-suave': v('exito-suave'),
        'exito-borde': v('exito-borde'),
        'texto-2': v('texto-2'),
        apagado: v('apagado'),
        // Nombres anteriores (se mantienen para no romper nada)
        brand: { 500: '#0EA5E9', 600: '#2563EB', 800: '#1E3A8A' },
        accent: { 500: '#10B981' },
        warn: { 500: '#F59E0B' },
        danger: { 500: '#EF4444' },
        surface: v('fondo'),
        ink: v('tinta'),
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
        ...Object.fromEntries(TAMANOS.map((n) => [String(n), px(n)])),
        xs: [px(12), px(16)],
        sm: [px(14), px(20)],
        base: [px(16), px(24)],
        lg: [px(18), px(28)],
        xl: [px(20), px(28)],
        '2xl': [px(24), px(32)],
        nota: [px(12.5), px(18)],
        cuerpo: [px(14), px(20)],
      },
      lineHeight: Object.fromEntries(INTERLINEAS.map((n) => [String(n), px(n)])),
    },
  },
  plugins: [],
};
