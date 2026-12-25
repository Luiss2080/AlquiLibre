import { usePreventRemove } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useDialogos } from '../components/ui';

/**
 * Si el formulario tiene cambios sin guardar, pregunta antes de salir (botón atrás,
 * gesto o «Volver»). Después de guardar, llama a `permitirSalida()` antes de navegar.
 */
export function useAvisoCambios(hayCambios: boolean) {
  const dialogos = useDialogos();
  const desactivar = useRef<() => void>(() => undefined);

  const quitarBloqueo = usePreventRemove(hayCambios, ({ repeat }) => {
    dialogos
      .confirmar({
        titulo: '¿Salir sin guardar?',
        mensaje: 'Tienes cambios que se van a perder.',
        tipo: 'aviso',
        textoAceptar: 'Salir sin guardar',
        textoCancelar: 'Seguir editando',
        peligro: true,
      })
      .then((salir) => {
        if (salir) {
          desactivar.current();
          repeat();
        }
      });
  });

  useEffect(() => {
    desactivar.current = quitarBloqueo;
  }, [quitarBloqueo]);

  return { permitirSalida: quitarBloqueo };
}
