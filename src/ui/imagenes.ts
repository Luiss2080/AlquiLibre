/**
 * Catálogo central de imágenes de la app. Las pantallas importan desde aquí y nunca
 * con `require` sueltos, así cambiar una imagen es tocar una sola línea.
 * Prompts y medidas: docs/IMAGENES-CODEX.md.
 */
export const marca = {
  icono: require('../../assets/images/marca/app-icon.png'),
};

export const cabeceras = {
  login: require('../../assets/images/cabeceras/cabecera-login.png'),
  proporcionLogin: 1536 / 977,
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  proporcionPie: 1536 / 466,
  inicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  proporcionInicio: 1536 / 685,
};

/** Ilustraciones de estado vacío (640×640, fondo transparente). */
export const vacios = {
  propiedades: require('../../assets/images/vacios/vacio-propiedades.png'),
  pagos: require('../../assets/images/vacios/vacio-pagos.png'),
  inquilinos: require('../../assets/images/vacios/vacio-inquilinos.png'),
  alDia: require('../../assets/images/vacios/vacio-al-dia.png'),
  sinAsignar: require('../../assets/images/vacios/vacio-sin-asignar.png'),
  error: require('../../assets/images/vacios/vacio-error.png'),
  recibos: require('../../assets/images/vacios/vacio-recibos.png'),
  busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
  equipo: require('../../assets/images/vacios/vacio-equipo.png'),
  notificaciones: require('../../assets/images/vacios/vacio-notificaciones.png'),
  favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
  ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
};

/** Bienvenida de 3 pasos (960×640, transparente). */
export const bienvenida = [
  require('../../assets/images/ilustraciones/onboarding-1.png'),
  require('../../assets/images/ilustraciones/onboarding-2.png'),
  require('../../assets/images/ilustraciones/onboarding-3.png'),
] as const;
export const proporcionBienvenida = 960 / 640;

export const recibo = {
  /** Franja de ondas para el encabezado del recibo (1200×300, transparente). */
  marca: require('../../assets/images/recibo/recibo-marca.png'),
};

/** Catálogo de tipos de propiedad (512×512, transparente). Claves de src/lib/catalogo.ts. */
export const tipos: Record<string, number> = {
  departamento: require('../../assets/images/tipos/tipo-departamento.png'),
  casa: require('../../assets/images/tipos/tipo-casa.png'),
  cuarto: require('../../assets/images/tipos/tipo-cuarto.png'),
  local: require('../../assets/images/tipos/tipo-local.png'),
  oficina: require('../../assets/images/tipos/tipo-oficina.png'),
  garaje: require('../../assets/images/tipos/tipo-garaje.png'),
};
