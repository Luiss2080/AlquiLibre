import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonContorno,
  BotonDegradado,
  BotonRedondo,
  Cargando,
  Chip,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../../../src/components/ui';
import { BotonFavorito } from '../../../src/components/BotonFavorito';
import { darDeBaja, listarPorPropiedad } from '../../../src/db/inquilinos';
import { listarPagosPorPropiedad, type PagoConInquilino } from '../../../src/db/pagos';
import { obtenerPropiedad } from '../../../src/db/propiedades';
import type { Inquilino, Propiedad } from '../../../src/db/tipos';
import { tipoDe } from '../../../src/lib/catalogo';
import { formatearMonto, formatearMontoCorto, hoyISO } from '../../../src/lib/format';
import { reprogramarAvisos } from '../../../src/lib/notificaciones';
import { usePermiso } from '../../../src/lib/sesion';
import { tipos, vacios } from '../../../src/ui/imagenes';
import { fechaCorta, periodoCorto } from '../../../src/ui/formato';
import { espacios } from '../../../src/ui/tokens';
import { volver } from '../../../src/lib/navegacion';

export default function DetallePropiedad() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const gestiona = usePermiso('gestionarPropiedades');
  const { id } = useLocalSearchParams<{ id: string }>();
  const propiedadId = Number(id);
  const [propiedad, setPropiedad] = useState<Propiedad | null | undefined>(undefined);
  const [inquilinos, setInquilinos] = useState<Inquilino[]>([]);
  const [pagos, setPagos] = useState<PagoConInquilino[]>([]);

  const cargar = useCallback(() => {
    obtenerPropiedad(db, propiedadId).then(setPropiedad);
    listarPorPropiedad(db, propiedadId).then(setInquilinos);
    listarPagosPorPropiedad(db, propiedadId).then(setPagos);
  }, [db, propiedadId]);
  useFocusEffect(cargar);

  const vigente = inquilinos.find((i) => i.fecha_baja === null);
  const historial = inquilinos.filter((i) => i.fecha_baja !== null);

  async function baja() {
    if (!vigente) return;
    const ok = await dialogos.confirmar({
      titulo: `¿Dar de baja a «${vigente.nombre}»?`,
      mensaje: 'Se conserva su historial y sus recibos, y la propiedad queda libre.',
      textoAceptar: 'Dar de baja',
      icono: 'exit-outline',
      peligro: true,
    });
    if (!ok) return;
    try {
      await darDeBaja(db, vigente.id, hoyISO());
      await reprogramarAvisos(db).catch(() => 0);
      cargar();
      dialogos.toast({ mensaje: `${vigente.nombre} quedó de baja; la propiedad está libre` });
    } catch {
      await dialogos.avisar({
        titulo: 'No se pudo guardar',
        mensaje: 'Inténtalo de nuevo.',
        tipo: 'error',
      });
    }
  }

  const tipo = tipoDe(propiedad?.tipo);
  const encabezado = (
    <EncabezadoApp
      titulo={propiedad?.nombre ?? 'Propiedad'}
      subtitulo={
        propiedad
          ? `${tipo.texto}${propiedad.direccion ? ` · ${propiedad.direccion}` : ''}`
          : undefined
      }
      onAtras={() => volver(router)}
      acciones={
        propiedad ? (
          <>
            <BotonFavorito tipo="propiedad" id={propiedad.id} nombre={propiedad.nombre} />
            {gestiona ? (
              <BotonRedondo
                icono="create-outline"
                etiqueta="Editar propiedad"
                onPress={() =>
                  router.push({ pathname: '/propiedad-form', params: { id: propiedad.id } })
                }
              />
            ) : null}
          </>
        ) : null
      }
    />
  );

  if (propiedad === undefined)
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando />
      </Pantalla>
    );
  if (propiedad === null) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso
          imagen={vacios.error}
          titulo="No encontramos la propiedad"
          mensaje="Puede que se haya borrado."
          accion="Volver"
          onAccion={() => volver(router)}
        />
      </Pantalla>
    );
  }

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.l}>
          <View className="flex-row items-center gap-4">
            <View className="w-[110px] h-[110px] rounded-tarjeta bg-celeste-claro items-center justify-center">
              <Image
                source={tipos[propiedad.tipo] ?? tipos.departamento}
                style={estilos.imagen}
                resizeMode="contain"
                accessibilityLabel={tipo.texto}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Chip
                tono={vigente ? 'exito' : 'aviso'}
                icono={vigente ? 'person' : 'key'}
                texto={vigente ? 'Ocupada' : 'Libre'}
              />
              <Text className="text-[32px] font-black text-tinta tracking-[-0.5px]">
                {formatearMontoCorto(propiedad.monto_mensual)}
              </Text>
              <Text className="text-[13px] text-gris">de alquiler por mes</Text>
            </View>
          </View>
          <View className="flex-row mt-4 border-t border-t-linea pt-3">
            <View className="flex-1 items-center">
              <Text className="text-[17px] font-black text-tinta">{pagos.length}</Text>
              <Text className="text-[13px] text-gris">pagos</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-[17px] font-black text-tinta">
                {formatearMontoCorto(pagos.reduce((t, g) => t + g.monto, 0))}
              </Text>
              <Text className="text-[13px] text-gris">cobrado en total</Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-[17px] font-black text-tinta">{inquilinos.length}</Text>
              <Text className="text-[13px] text-gris">inquilinos</Text>
            </View>
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion titulo="Inquilino actual" />
      </Aparece>
      <Aparece indice={2}>
        {vigente ? (
          <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
            <OpcionHoja
              icono="person"
              texto={vigente.nombre}
              detalle={`Cobra el día ${vigente.dia_cobro} · contrato ${vigente.fin_contrato ? `hasta ${fechaCorta(vigente.fin_contrato)}` : 'indefinido'}`}
              onPress={() =>
                router.push({ pathname: '/inquilino/[id]', params: { id: vigente.id } })
              }
            />
            <View className="flex-row justify-between px-1">
              <Text className="text-[13px] text-gris">
                Ingreso: {fechaCorta(vigente.fecha_ingreso)}
              </Text>
              <Text className="text-[13px] text-gris">
                Garantía: {formatearMonto(vigente.garantia)}
              </Text>
            </View>
            <BotonDegradado
              texto="Registrar pago"
              icono="cash-outline"
              variante="acento"
              onPress={() =>
                router.push({ pathname: '/registrar-pago', params: { inquilinoId: vigente.id } })
              }
            />
            {gestiona ? (
              <BotonContorno texto="Dar de baja" icono="exit-outline" peligro onPress={baja} />
            ) : null}
          </Hoja>
        ) : (
          <Aviso
            imagen={vacios.sinAsignar}
            titulo="Está libre"
            mensaje={
              gestiona
                ? 'Asigna un inquilino para empezar a cobrar.'
                : 'Todavía no tiene inquilino.'
            }
            accion={gestiona ? 'Asignar inquilino' : undefined}
            iconoAccion="person-add-outline"
            onAccion={() =>
              router.push({ pathname: '/inquilino-form', params: { propiedadId: propiedad.id } })
            }
          />
        )}
      </Aparece>

      <Aparece indice={3}>
        <TituloSeccion titulo="Historial de pagos" subtitulo="Toca uno para ver su recibo" />
      </Aparece>
      <Aparece indice={4}>
        <Hoja relleno={espacios.m}>
          {pagos.length === 0 ? (
            <Aviso plano imagen={vacios.pagos} mensaje="Todavía no hay pagos en esta propiedad." />
          ) : (
            pagos.map((g, i) => (
              <View key={g.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono="receipt"
                  variante="acento"
                  texto={`${periodoCorto(g.periodo)} · ${g.inquilino}`}
                  detalle={`Pagado el ${fechaCorta(g.fecha)}`}
                  onPress={() => router.push({ pathname: '/recibo/[id]', params: { id: g.id } })}
                  derecha={
                    <Text className="text-[15px] font-extrabold text-tinta">
                      {formatearMontoCorto(g.monto)}
                    </Text>
                  }
                />
              </View>
            ))
          )}
        </Hoja>
      </Aparece>

      {historial.length > 0 ? (
        <>
          <TituloSeccion titulo="Inquilinos anteriores" />
          <Hoja relleno={espacios.m}>
            {historial.map((i, n) => (
              <View key={i.id}>
                {n > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono="person-outline"
                  variante="oscuro"
                  texto={i.nombre}
                  detalle={`${fechaCorta(i.fecha_ingreso)} → ${fechaCorta(i.fecha_baja)}`}
                  onPress={() => router.push({ pathname: '/inquilino/[id]', params: { id: i.id } })}
                />
              </View>
            ))}
          </Hoja>
        </>
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  imagen: { width: 100, height: 100 },
});
