/** Estado en memoria: se reinicia al cerrar la app, por lo que pide PIN en cada apertura. */
let desbloqueado = false;
export const estaDesbloqueado = () => desbloqueado;
export const marcarDesbloqueado = (v: boolean) => {
  desbloqueado = v;
};
