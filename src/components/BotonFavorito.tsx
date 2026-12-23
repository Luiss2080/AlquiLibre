import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { alternarFavorito, esFavorito, type TipoFavorito } from '../db/favoritos';
import { BotonRedondo, useDialogos } from './ui';

/** Estrella de la cabecera para guardar una propiedad o un inquilino en Favoritos. */
export function BotonFavorito({ tipo, id, nombre }: { tipo: TipoFavorito; id: number; nombre: string }) {
  const db = useSQLiteContext();
  const dialogos = useDialogos();
  const [marcado, setMarcado] = useState(false);

  useEffect(() => {
    esFavorito(db, tipo, id).then(setMarcado);
  }, [db, tipo, id]);

  async function alternar() {
    const nuevo = await alternarFavorito(db, tipo, id);
    setMarcado(nuevo);
    dialogos.toast({
      mensaje: nuevo ? `${nombre} se guardó en favoritos` : `${nombre} ya no está en favoritos`,
      tipo: nuevo ? 'exito' : 'info',
      accion: { texto: 'Deshacer', alPresionar: () => alternarFavorito(db, tipo, id).then(setMarcado) },
    });
  }

  return <BotonRedondo icono={marcado ? 'star' : 'star-outline'} etiqueta={marcado ? 'Quitar de favoritos' : 'Guardar en favoritos'} onPress={alternar} />;
}
