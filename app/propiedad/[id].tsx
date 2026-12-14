import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { Boton } from '../../src/components/Boton';
import { Chip } from '../../src/components/Chip';
import { Tarjeta } from '../../src/components/Tarjeta';
import { darDeBaja, listarPorPropiedad } from '../../src/db/inquilinos';
import { listarPagosPorPropiedad, type PagoConInquilino } from '../../src/db/pagos';
import { obtenerPropiedad } from '../../src/db/propiedades';
import type { Inquilino, Propiedad } from '../../src/db/tipos';
import { confirmar } from '../../src/lib/confirmar';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { formatearMonto, hoyISO } from '../../src/lib/format';

export default function DetallePropiedad() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const propiedadId = Number(id);
  const [propiedad, setPropiedad] = useState<Propiedad | null>(null);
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

  function baja() {
    if (!vigente) return;
    confirmar(`¿Dar de baja a «${vigente.nombre}»?`, 'Se conserva su historial y la propiedad queda libre', 'Dar de baja', async () => {
      try {
        await darDeBaja(db, vigente.id, hoyISO());
        await reprogramarAvisos(db);
        cargar();
      } catch {
        Alert.alert('Error', 'No se pudo guardar. Inténtalo de nuevo');
      }
    });
  }

  if (!propiedad) return <Stack.Screen options={{ title: 'Propiedad' }} />;

  return (
    <ScrollView className="flex-1 bg-surface" contentContainerClassName="p-4 gap-4 pb-10">
      <Stack.Screen options={{ title: propiedad.nombre }} />
      <Tarjeta decorada className="gap-1">
        <View className="flex-row justify-between items-center">
          <Text className="text-ink text-xl font-bold">{propiedad.nombre}</Text>
          <Chip tono={vigente ? 'exito' : 'aviso'} texto={vigente ? 'Ocupada' : 'Libre'} />
        </View>
        {propiedad.direccion ? <Text className="text-slate-500">{propiedad.direccion}</Text> : null}
        <Text className="text-ink text-3xl font-extrabold mt-2">{formatearMonto(propiedad.monto_mensual)}</Text>
        <Text className="text-slate-500">por mes</Text>
        <View className="mt-3">
          <Boton texto="Editar propiedad" variante="secundario" onPress={() => router.push({ pathname: '/propiedad-form', params: { id: propiedad.id } })} />
        </View>
      </Tarjeta>

      <Text className="text-ink text-lg font-bold">Inquilino actual</Text>
      {vigente ? (
        <Tarjeta className="gap-1">
          <Text className="text-ink font-bold text-base">{vigente.nombre}</Text>
          {vigente.telefono ? <Text className="text-slate-500">Tel. {vigente.telefono}</Text> : null}
          <Text className="text-slate-500">Día de cobro: {vigente.dia_cobro}</Text>
          <Text className="text-slate-500">Ingreso: {vigente.fecha_ingreso ?? '—'}</Text>
          <Text className="text-slate-500">Fin de contrato: {vigente.fin_contrato ?? 'Indefinido'}</Text>
          <Text className="text-slate-500">Garantía: {formatearMonto(vigente.garantia)}</Text>
          <View className="gap-2 mt-3">
            <Boton texto="Registrar pago" onPress={() => router.push({ pathname: '/registrar-pago', params: { inquilinoId: vigente.id } })} />
            <Boton texto="Editar inquilino" variante="secundario" onPress={() => router.push({ pathname: '/inquilino-form', params: { id: vigente.id } })} />
            <Boton texto="Dar de baja" variante="peligro" onPress={baja} />
          </View>
        </Tarjeta>
      ) : (
        <Tarjeta className="gap-3">
          <Text className="text-slate-500">Esta propiedad está libre. Asigna un inquilino para empezar a cobrar.</Text>
          <Boton texto="Asignar inquilino" onPress={() => router.push({ pathname: '/inquilino-form', params: { propiedadId: propiedad.id } })} />
        </Tarjeta>
      )}

      <Text className="text-ink text-lg font-bold">Historial de pagos</Text>
      {pagos.length === 0 ? (
        <Tarjeta>
          <Text className="text-slate-500">Todavía no hay pagos. Registra el primero desde el inquilino actual.</Text>
        </Tarjeta>
      ) : (
        <Tarjeta className="gap-3">
          {pagos.map((g) => (
            <Pressable key={g.id} onPress={() => router.push({ pathname: '/recibo/[id]', params: { id: g.id } })} accessibilityRole="button" accessibilityLabel={`Ver recibo de ${g.periodo}`} className="flex-row justify-between items-center">
              <View>
                <Text className="text-ink font-semibold">{g.periodo} · {g.inquilino}</Text>
                <Text className="text-slate-500 text-sm">{g.fecha}</Text>
              </View>
              <Text className="text-ink font-bold">{formatearMonto(g.monto)} ›</Text>
            </Pressable>
          ))}
        </Tarjeta>
      )}

      {historial.length > 0 ? (
        <>
          <Text className="text-ink text-lg font-bold">Inquilinos anteriores</Text>
          {historial.map((i) => (
            <Tarjeta key={i.id}>
              <Text className="text-ink font-semibold">{i.nombre}</Text>
              <Text className="text-slate-500 text-sm">
                {i.fecha_ingreso ?? '—'} → {i.fecha_baja}
              </Text>
            </Tarjeta>
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}
