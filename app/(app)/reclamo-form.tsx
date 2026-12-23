import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import {
  Aparece,
  BotonDegradado,
  Campo,
  Chips,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import { listarPropiedades, type PropiedadConEstado } from '../../src/db/propiedades';
import { crearReclamo, type PrioridadReclamo } from '../../src/db/reclamos';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { volver } from '../../src/lib/navegacion';
import { CATEGORIAS_RECLAMO, validarReclamo } from '../../src/lib/reclamos';
import { useSesion } from '../../src/lib/sesion';
import { tipos } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

export default function FormularioReclamo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [propiedades, setPropiedades] = useState<PropiedadConEstado[]>([]);
  const [propiedadId, setPropiedadId] = useState<number | null>(null);
  const [categoria, setCategoria] = useState('mantenimiento');
  const [prioridad, setPrioridad] = useState<PrioridadReclamo>('media');
  const [asunto, setAsunto] = useState('');
  const [detalle, setDetalle] = useState('');
  const [errores, setErrores] = useState<Partial<Record<'asunto' | 'detalle', string>>>({});
  const [guardando, setGuardando] = useState(false);
  const { permitirSalida } = useAvisoCambios(asunto.trim() !== '' || detalle.trim() !== '');

  useFocusEffect(
    useCallback(() => {
      listarPropiedades(db).then(setPropiedades);
    }, [db]),
  );

  const elegida = propiedades.find((p) => p.id === propiedadId) ?? null;

  function elegirPropiedad() {
    dialogos.opciones('¿En qué propiedad?', [
      { icono: 'remove-circle-outline', texto: 'Sin propiedad', detalle: 'Un reclamo general', marcada: propiedadId === null, onPress: () => setPropiedadId(null) },
      ...propiedades.map((p) => ({
        icono: 'business' as const,
        imagen: tipos[p.tipo],
        texto: p.nombre,
        detalle: p.inquilino_vigente ?? 'Libre',
        marcada: p.id === propiedadId,
        onPress: () => setPropiedadId(p.id),
      })),
    ]);
  }

  async function guardar() {
    const e = validarReclamo({ asunto, detalle });
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      // El inquilino es el vigente de la propiedad elegida (si hay).
      const inq = propiedadId
        ? await db.getFirstAsync<{ id: number }>('SELECT id FROM inquilinos WHERE propiedad_id = ? AND fecha_baja IS NULL LIMIT 1', propiedadId)
        : null;
      const id = await crearReclamo(db, { propiedad_id: propiedadId, inquilino_id: inq?.id ?? null, categoria, asunto, detalle, prioridad, autor: sesion?.nombre ?? null });
      permitirSalida();
      dialogos.toast({ mensaje: 'Reclamo anotado. Síguelo hasta resolverlo.' });
      router.replace({ pathname: '/reclamo/[id]', params: { id } });
    } catch (err) {
      console.error(err);
      await dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Nuevo reclamo" subtitulo="Lo que te pide un inquilino" onAtras={() => volver(router, '/reclamos')} />}
      pie={<BotonDegradado texto="Guardar reclamo" icono="save-outline" onPress={guardar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.m}>
          <OpcionHoja
            icono="business"
            imagen={elegida ? tipos[elegida.tipo] : undefined}
            texto={elegida ? elegida.nombre : 'Sin propiedad'}
            detalle={elegida ? `Inquilino: ${elegida.inquilino_vigente ?? 'ninguno'}` : 'Toca para elegir la propiedad'}
            onPress={elegirPropiedad}
          />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja style={{ gap: espacios.l }}>
          <Campo etiqueta="Asunto" icono="chatbox-ellipses-outline" placeholder="Ej.: Gotea la ducha" value={asunto} onChangeText={setAsunto} error={errores.asunto} maxLength={80} />
          <Campo
            etiqueta="Detalle (opcional)"
            icono="document-text-outline"
            placeholder="Qué pasó, desde cuándo, a qué hora se puede ir"
            value={detalle}
            onChangeText={setDetalle}
            error={errores.detalle}
            multiline
            maxLength={600}
            ayuda={`${detalle.length}/600`}
          />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <TituloSeccion titulo="Categoría" />
      </Aparece>
      <Aparece indice={3}>
        <Hoja>
          <Chips etiqueta="Categoría" valor={categoria} onCambiar={setCategoria} opciones={CATEGORIAS_RECLAMO} />
        </Hoja>
      </Aparece>
      <Aparece indice={4}>
        <TituloSeccion titulo="Prioridad" subtitulo="Los urgentes aparecen primero y en Notificaciones" />
      </Aparece>
      <Aparece indice={5}>
        <Hoja>
          <Chips<PrioridadReclamo>
            etiqueta="Prioridad"
            valor={prioridad}
            onCambiar={setPrioridad}
            opciones={[
              { valor: 'baja', texto: 'Baja', icono: 'arrow-down-outline' },
              { valor: 'media', texto: 'Media', icono: 'remove-outline' },
              { valor: 'alta', texto: 'Alta (urgente)', icono: 'alert-circle-outline' },
            ]}
          />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
