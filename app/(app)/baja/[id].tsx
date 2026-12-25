import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonDegradado,
  Campo,
  Cargando,
  Chips,
  EncabezadoApp,
  FilaDato,
  Hoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
  type OpcionChip,
} from '../../../src/components/ui';
import { darDeBaja, obtenerInquilino } from '../../../src/db/inquilinos';
import type { Inquilino } from '../../../src/db/tipos';
import { validarCierreGarantia, type DestinoGarantia } from '../../../src/lib/actas';
import { formatearMonto, hoyISO } from '../../../src/lib/format';
import { volver } from '../../../src/lib/navegacion';
import { reprogramarAvisos } from '../../../src/lib/notificaciones';
import { usePermiso } from '../../../src/lib/sesion';
import { fechaCorta } from '../../../src/ui/formato';
import { espacios } from '../../../src/ui/tokens';

const DESTINOS: OpcionChip<DestinoGarantia>[] = [
  { valor: 'completa', texto: 'Devuelta completa', icono: 'checkmark-circle-outline' },
  { valor: 'parte', texto: 'Devuelta en parte', icono: 'remove-circle-outline' },
  { valor: 'retenida', texto: 'Retenida', icono: 'lock-closed-outline' },
];

/** Dar de baja a un inquilino registrando qué pasó con la garantía (RN-08 y RP-02). */
export default function BajaInquilino() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const gestiona = usePermiso('gestionarInquilinos');
  const { id } = useLocalSearchParams<{ id: string }>();
  const [inq, setInq] = useState<Inquilino | null | undefined>(undefined);
  const [destino, setDestino] = useState<DestinoGarantia>('completa');
  const [monto, setMonto] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<{ monto?: string; nota?: string }>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    obtenerInquilino(db, Number(id))
      .then(setInq)
      .catch(() => setInq(null));
  }, [db, id]);

  const encabezado = <EncabezadoApp titulo="Dar de baja" subtitulo={inq?.nombre ?? 'Cierre del contrato'} onAtras={() => volver(router)} />;
  if (!gestiona) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso icono="lock-closed" titulo="Solo el dueño" mensaje="Las bajas de contrato las hace el dueño de las propiedades." />
      </Pantalla>
    );
  }
  if (inq === undefined) {
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando />
      </Pantalla>
    );
  }
  if (inq === null || inq.fecha_baja) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso icono="checkmark-done" titulo="Este contrato ya está cerrado" mensaje="El inquilino ya fue dado de baja o se borró." accion="Volver" onAccion={() => volver(router)} />
      </Pantalla>
    );
  }
  const actual = inq;
  const conGarantia = actual.garantia > 0;

  async function confirmar() {
    const r = validarCierreGarantia(actual.garantia, destino, monto, nota);
    if (!r.ok) return setErrores(r.errores);
    setErrores({});
    const ok = await dialogos.confirmar({
      titulo: `¿Dar de baja a «${actual.nombre}»?`,
      mensaje: 'Se conserva su historial, sus recibos y sus actas, y la propiedad queda libre.',
      textoAceptar: 'Dar de baja',
      icono: 'exit-outline',
      peligro: true,
    });
    if (!ok) return;
    setGuardando(true);
    try {
      await darDeBaja(db, actual.id, hoyISO(), { devuelta: r.devuelta, nota: r.nota });
      await reprogramarAvisos(db).catch(() => 0);
      dialogos.toast({ mensaje: `${actual.nombre} quedó de baja; la propiedad está libre` });
      volver(router);
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo dar de baja', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={encabezado}
      pie={<BotonDegradado texto="Dar de baja" icono="exit-outline" variante="peligro" onPress={confirmar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.l}>
          <FilaDato etiqueta="Inquilino" valor={actual.nombre} />
          <FilaDato etiqueta="Ingreso" valor={fechaCorta(actual.fecha_ingreso)} />
          <FilaDato etiqueta="Fecha de baja" valor={fechaCorta(hoyISO())} />
          <FilaDato etiqueta="Garantía" valor={conGarantia ? formatearMonto(actual.garantia) : 'Sin garantía'} separador={false} />
        </Hoja>
      </Aparece>

      {conGarantia ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="¿Qué pasó con la garantía?" subtitulo="Queda anotado en el historial del inquilino" icono="shield-checkmark" />
            <Chips<DestinoGarantia> etiqueta="Destino de la garantía" valor={destino} opciones={DESTINOS} onCambiar={(d) => { setDestino(d); setErrores({}); }} />
            {destino === 'parte' ? (
              <Campo etiqueta="Monto devuelto (Bs)" icono="cash-outline" value={monto} onChangeText={setMonto} keyboardType="decimal-pad" placeholder="0" error={errores.monto} />
            ) : null}
            <Campo
              etiqueta={destino === 'completa' ? 'Nota (opcional)' : 'Motivo de lo retenido'}
              icono="create-outline"
              value={nota}
              onChangeText={setNota}
              placeholder={destino === 'completa' ? 'Ej.: entregó las llaves en orden' : 'Ej.: pintura y un vidrio roto'}
              error={errores.nota}
              multiline
            />
          </Hoja>
        </Aparece>
      ) : null}
      <View className="px-1">
        <Text className="text-nota text-gris">Antes de dar de baja puedes completar el acta de devolución con fotos desde el detalle del inquilino.</Text>
      </View>
    </Pantalla>
  );
}
