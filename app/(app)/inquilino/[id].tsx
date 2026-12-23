import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Linking, Text, View } from 'react-native';

import {
  Aparece,
  Avatar,
  Aviso,
  BotonContorno,
  BotonDegradado,
  BotonRedondo,
  Cargando,
  Chip,
  EncabezadoApp,
  FilaDato,
  Hoja,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../../../src/components/ui';
import { BotonFavorito } from '../../../src/components/BotonFavorito';
import { leerPlantilla } from '../../../src/db/ajustes';
import { listarActas } from '../../../src/db/actas';
import { eliminarInquilino, obtenerInquilino } from '../../../src/db/inquilinos';
import { textoGarantia, type Acta } from '../../../src/lib/actas';
import { listarCobros, listarPagosPorInquilino, type Cobro } from '../../../src/db/pagos';
import { obtenerPropiedad } from '../../../src/db/propiedades';
import type { Inquilino, Pago, Propiedad } from '../../../src/db/tipos';
import { aplicarPlantilla, enlaceWhatsApp } from '../../../src/lib/avisos';
import { metodoDe } from '../../../src/lib/catalogo';
import { formatearMonto, formatearMontoCorto } from '../../../src/lib/format';
import { reprogramarAvisos } from '../../../src/lib/notificaciones';
import { diasParaVencer } from '../../../src/lib/pagos';
import { usePermiso } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { fechaCorta, periodoCorto } from '../../../src/ui/formato';
import { espacios } from '../../../src/ui/tokens';
import { volver } from '../../../src/lib/navegacion';

export default function DetalleInquilino() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const gestiona = usePermiso('gestionarInquilinos');
  const { id } = useLocalSearchParams<{ id: string }>();
  const inquilinoId = Number(id);
  const [inq, setInq] = useState<Inquilino | null | undefined>(undefined);
  const [propiedad, setPropiedad] = useState<Propiedad | null>(null);
  const [cobro, setCobro] = useState<Cobro | null>(null);
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [plantilla, setPlantilla] = useState('');

  const [actas, setActas] = useState<Acta[]>([]);
  const cargar = useCallback(() => {
    obtenerInquilino(db, inquilinoId).then((i) => {
      setInq(i);
      if (i?.propiedad_id) obtenerPropiedad(db, i.propiedad_id).then(setPropiedad);
    });
    listarCobros(db).then((cs) => setCobro(cs.find((c) => c.inquilinoId === inquilinoId) ?? null));
    listarPagosPorInquilino(db, inquilinoId).then(setPagos);
    leerPlantilla(db).then(setPlantilla);
    listarActas(db, inquilinoId).then(setActas).catch(() => setActas([]));
  }, [db, inquilinoId]);
  useFocusEffect(cargar);

  function baja() {
    if (!inq) return;
    router.push({ pathname: '/baja/[id]', params: { id: inq.id } });
  }

  async function borrar() {
    if (!inq) return;
    const ok = await dialogos.confirmar({
      titulo: `¿Borrar «${inq.nombre}»?`,
      mensaje: 'No se puede deshacer.',
      textoAceptar: 'Borrar',
      icono: 'trash-outline',
      peligro: true,
    });
    if (!ok) return;
    try {
      await eliminarInquilino(db, inq.id);
      await reprogramarAvisos(db).catch(() => 0);
      dialogos.toast({ mensaje: `«${inq.nombre}» se borró` });
      volver(router);
    } catch (e) {
      await dialogos.avisar({
        titulo: 'No se puede borrar',
        mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.',
        tipo: 'aviso',
      });
    }
  }

  function whatsapp() {
    if (!inq?.telefono || !cobro) return;
    const texto = aplicarPlantilla(plantilla, {
      nombre: inq.nombre,
      propiedad: cobro.propiedad,
      saldo: formatearMonto(cobro.saldo),
    });
    Linking.openURL(enlaceWhatsApp(inq.telefono, texto)).catch(() =>
      dialogos.avisar({
        titulo: 'No se pudo abrir WhatsApp',
        mensaje: 'Revisa que esté instalado.',
        tipo: 'error',
      }),
    );
  }

  const encabezado = (
    <EncabezadoApp
      titulo={inq?.nombre ?? 'Inquilino'}
      subtitulo={propiedad ? propiedad.nombre : undefined}
      onAtras={() => volver(router)}
      acciones={
        inq ? (
          <>
            <BotonFavorito tipo="inquilino" id={inq.id} nombre={inq.nombre} />
            {gestiona ? (
              <BotonRedondo
                icono="create-outline"
                etiqueta="Editar inquilino"
                onPress={() => router.push({ pathname: '/inquilino-form', params: { id: inq.id } })}
              />
            ) : null}
          </>
        ) : null
      }
    />
  );

  if (inq === undefined)
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando />
      </Pantalla>
    );
  if (inq === null) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso
          imagen={vacios.error}
          titulo="No encontramos al inquilino"
          mensaje="Puede que se haya borrado."
          accion="Volver"
          onAccion={() => volver(router)}
        />
      </Pantalla>
    );
  }

  const vigente = inq.fecha_baja === null;
  const dias = diasParaVencer(inq.fin_contrato);
  const total = pagos.reduce((t, g) => t + g.monto, 0);

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja acento relleno={espacios.l} style={{ gap: espacios.m }}>
          <View className="flex-row items-center gap-4">
            <Avatar nombre={inq.nombre} tamano={60} />
            <View style={{ flex: 1, gap: 6 }}>
              <View className="flex-row flex-wrap gap-1.5">
                {!vigente ? (
                  <Chip tono="neutro" texto={`De baja desde ${fechaCorta(inq.fecha_baja)}`} />
                ) : cobro?.moroso ? (
                  <Chip
                    tono="peligro"
                    icono="warning"
                    texto={`${cobro.diasAtraso} días de atraso`}
                  />
                ) : (
                  <Chip tono="exito" icono="checkmark" texto="Al día" />
                )}
                {vigente && dias !== null && dias <= 30 ? (
                  <Chip
                    tono="aviso"
                    texto={dias < 0 ? 'Contrato vencido' : `Vence en ${dias} días`}
                  />
                ) : null}
              </View>
              {vigente && cobro ? (
                <>
                  <Text className="text-30 font-black text-tinta">
                    {formatearMontoCorto(cobro.saldo)}
                  </Text>
                  <Text className="text-13 text-gris">
                    {cobro.saldo > 0 ? 'saldo de este mes' : 'pagó todo este mes'}
                  </Text>
                </>
              ) : (
                <Text className="text-13 text-gris">
                  {formatearMontoCorto(total)} pagados en total
                </Text>
              )}
            </View>
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.l}>
          <FilaDato etiqueta="Teléfono" valor={inq.telefono ?? '—'} />
          <FilaDato etiqueta="Día de cobro" valor={`Día ${inq.dia_cobro} de cada mes`} />
          <FilaDato etiqueta="Ingreso" valor={fechaCorta(inq.fecha_ingreso)} />
          <FilaDato
            etiqueta="Fin de contrato"
            valor={inq.fin_contrato ? fechaCorta(inq.fin_contrato) : 'Indefinido'}
          />
          <FilaDato etiqueta="Garantía" valor={formatearMonto(inq.garantia)} separador={vigente ? false : undefined} />
          {!vigente ? (
            <FilaDato etiqueta="Al cerrar" valor={textoGarantia(inq.garantia, inq.garantia_devuelta)} separador={!inq.garantia_nota ? false : undefined} />
          ) : null}
          {!vigente && inq.garantia_nota ? <FilaDato etiqueta="Motivo" valor={inq.garantia_nota} separador={false} /> : null}
        </Hoja>
      </Aparece>

      {vigente ? (
        <Aparece indice={2} style={{ gap: espacios.m }}>
          <BotonDegradado
            texto="Registrar pago"
            icono="cash-outline"
            variante="acento"
            onPress={() =>
              router.push({ pathname: '/registrar-pago', params: { inquilinoId: inq.id } })
            }
          />
          {inq.telefono && cobro && cobro.saldo > 0 ? (
            <BotonContorno texto="Cobrar por WhatsApp" icono="logo-whatsapp" onPress={whatsapp} />
          ) : null}
        </Aparece>
      ) : null}

      <TituloSeccion titulo="Actas con fotos" subtitulo="Estado del inmueble al entregar y al devolver" icono="camera" />
      <Hoja relleno={espacios.m}>
        {(['entrega', 'devolucion'] as const).map((tipo, i) => {
          const a = actas.find((x) => x.tipo === tipo);
          return (
            <View key={tipo}>
              {i > 0 ? <Separador /> : null}
              <OpcionHoja
                icono={tipo === 'entrega' ? 'key' : 'return-down-back'}
                texto={tipo === 'entrega' ? 'Acta de entrega' : 'Acta de devolución'}
                detalle={a ? (a.firmada ? 'Firmada: ya no se modifica' : 'En borrador') : 'Sin crear'}
                onPress={() => router.push({ pathname: '/acta/[id]', params: { id: inq.id, tipo } })}
                derecha={a?.firmada ? <Chip tono="exito" icono="lock-closed" texto="Firmada" /> : undefined}
              />
            </View>
          );
        })}
        {actas.length === 2 ? (
          <>
            <Separador />
            <OpcionHoja icono="git-compare" variante="acento" texto="Comparar entrega y devolución" detalle="Fotos lado a lado por ambiente" onPress={() => router.push({ pathname: '/acta-comparar/[id]', params: { id: inq.id } })} />
          </>
        ) : null}
      </Hoja>

      <TituloSeccion titulo="Pagos" subtitulo={`${pagos.length} registrados`} />
      <Hoja relleno={espacios.m}>
        {pagos.length === 0 ? (
          <Aviso plano imagen={vacios.pagos} mensaje="Todavía no tiene pagos." />
        ) : (
          pagos.map((g, i) => (
            <View key={g.id}>
              {i > 0 ? <Separador /> : null}
              <OpcionHoja
                icono={metodoDe(g.metodo).icono}
                variante="acento"
                texto={periodoCorto(g.periodo)}
                detalle={`${fechaCorta(g.fecha)} · ${metodoDe(g.metodo).texto}`}
                onPress={() => router.push({ pathname: '/recibo/[id]', params: { id: g.id } })}
                derecha={
                  <Text className="text-15 font-extrabold text-tinta">
                    {formatearMontoCorto(g.monto)}
                  </Text>
                }
              />
            </View>
          ))
        )}
      </Hoja>

      {gestiona ? (
        vigente ? (
          <BotonContorno texto="Dar de baja" icono="exit-outline" peligro onPress={baja} />
        ) : pagos.length === 0 ? (
          <BotonContorno texto="Borrar inquilino" icono="trash-outline" peligro onPress={borrar} />
        ) : null
      ) : null}
      {gestiona && vigente && pagos.length === 0 ? (
        <BotonContorno texto="Borrar inquilino" icono="trash-outline" peligro onPress={borrar} />
      ) : null}
    </Pantalla>
  );
}
