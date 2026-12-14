/** Sesión en memoria: se reinicia al cerrar la app (salvo «Recordarme»). */
let usuario: string | null = null;
export const usuarioActual = () => usuario;
export const iniciarSesion = (u: string) => {
  usuario = u;
};
export const cerrarSesionLocal = () => {
  usuario = null;
};
