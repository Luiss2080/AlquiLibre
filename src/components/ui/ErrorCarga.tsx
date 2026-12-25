import { vacios } from '../../ui/imagenes';
import { Aviso } from './Aviso';

/** Estado de error al leer la base: mensaje claro y botón para reintentar (el detalle va a la consola). */
export function ErrorCarga({ onReintentar }: { onReintentar: () => void }) {
  return (
    <Aviso
      imagen={vacios.error}
      titulo="No se pudo cargar"
      mensaje="Algo falló al leer tus datos. Inténtalo de nuevo."
      accion="Reintentar"
      iconoAccion="refresh"
      onAccion={onReintentar}
    />
  );
}
