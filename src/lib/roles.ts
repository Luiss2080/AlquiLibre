/** Roles de las cuentas locales y qué puede hacer cada uno. */
export type Rol = 'duenio' | 'encargado';

export type Accion =
  | 'gestionarPropiedades'
  | 'gestionarInquilinos'
  | 'registrarPagos'
  | 'verResumen'
  | 'exportar'
  | 'configurarAvisos'
  | 'editarPlantilla'
  | 'gestionarEquipo'
  | 'datosRecibo';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  duenio: [
    'gestionarPropiedades',
    'gestionarInquilinos',
    'registrarPagos',
    'verResumen',
    'exportar',
    'configurarAvisos',
    'editarPlantilla',
    'gestionarEquipo',
    'datosRecibo',
  ],
  // El encargado cobra, emite recibos y avisa a los morosos; no cambia contratos ni la configuración.
  encargado: ['registrarPagos', 'configurarAvisos'],
};

export function puede(rol: Rol, accion: Accion): boolean {
  return PERMISOS[rol].includes(accion);
}

export function etiquetaRol(rol: Rol): string {
  return rol === 'duenio' ? 'Dueño/a' : 'Encargado/a de cobros';
}
