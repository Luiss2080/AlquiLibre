import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccesoRapido } from '../../src/components/AccesoRapido';
import { EstadoVacio } from '../../src/components/EstadoVacio';
import { Chip } from '../../src/components/Chip';
import { Tarjeta } from '../../src/components/Tarjeta';
import { listarUltimosPagos, resumenDelMes, type ResumenMes } from '../../src/db/pagos';
import { formatearMonto } from '../../src/lib/format';
import { nombreMes, saludoPorHora } from '../../src/lib/saludo';
import { NOMBRE, colores } from '../../src/theme';

export default function Inicio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const ahora = new Date();
  const [resumen, setResumen] = useState<ResumenMes>({ cobrado: 0, esperado: 0, pendiente: 0, morosos: 0 });
  const [ultimos, setUltimos] = useState<Awaited<ReturnType<typeof listarUltimosPagos>>>([]);

  useFocusEffect(
    useCallback(() => {
      resumenDelMes(db).then(setResumen);
      listarUltimosPagos(db).then(setUltimos);
    }, [db]),
  );

  const { cobrado, pendiente, morosos, esperado } = resumen;
  const avance = esperado > 0 ? Math.min(100, Math.round((cobrado / esperado) * 100)) : 0;

  return (
    <ScrollView className="flex-1 bg-surface" contentContainerClassName="pb-32">
      <LinearGradient
        colors={[colores.profundo, colores.secundario, colores.primario]}
        style={{ paddingTop: top + 12, paddingHorizontal: 20, paddingBottom: 56 }}
      >
        <View className="flex-row items-center gap-2">
          <Ionicons name="home" size={22} color={colores.blanco} />
          <Text className="text-white text-xl font-bold">{NOMBRE}</Text>
        </View>
        <Text className="text-blue-100 mt-5">{saludoPorHora(ahora.getHours())}</Text>
        <Text className="text-white text-3xl font-bold">Bienvenido</Text>
      </LinearGradient>

      <View className="px-4 -mt-10 gap-3">
        <Tarjeta>
          <Text className="text-slate-500 font-semibold">Cobrado en {nombreMes(ahora)}</Text>
          <Text className="text-ink text-4xl font-extrabold mt-1">{formatearMonto(cobrado)}</Text>
          <View className="flex-row gap-2 mt-3 flex-wrap">
            <Chip tono="aviso" texto={`Pendiente: ${formatearMonto(pendiente)}`} />
            <Pressable onPress={() => router.push('/morosos')} accessibilityRole="button" accessibilityLabel={`Ver morosos: ${morosos}`}>
              <Chip tono="peligro" texto={`Morosos: ${morosos}`} />
            </Pressable>
          </View>
          <View className="h-2.5 bg-slate-200 rounded-full mt-4 overflow-hidden">
            <View className="h-full bg-accent-500 rounded-full" style={{ width: `${avance}%` }} />
          </View>
          <Text className="text-accent-500 font-bold text-right mt-1">{avance}%</Text>
        </Tarjeta>

        <View className="flex-row gap-3">
          <AccesoRapido icono="card" titulo="Registrar pago" subtitulo="Cobro del mes" onPress={() => router.push('/registrar-pago')} />
          <AccesoRapido icono="person-add" titulo="Nuevo inquilino" subtitulo="Agregar contrato" onPress={() => router.push('/inquilinos')} />
          <AccesoRapido icono="document-text" titulo="Ver recibos" subtitulo="PDF y WhatsApp" onPress={() => router.push('/propiedades')} />
        </View>

        <Tarjeta>
          <View className="flex-row items-center gap-2">
            <Ionicons name="calendar-outline" size={22} color={colores.secundario} />
            <Text className="text-ink text-lg font-bold">Próximos vencimientos</Text>
          </View>
          <Text className="text-slate-500 mt-3">Todavía no hay vencimientos próximos.</Text>
        </Tarjeta>

        <Tarjeta>
          <View className="flex-row items-center gap-2">
            <Ionicons name="layers-outline" size={22} color={colores.secundario} />
            <Text className="text-ink text-lg font-bold">Últimos pagos</Text>
          </View>
          {ultimos.length === 0 ? (
            <EstadoVacio imagen={require('../../assets/images/empty-pagos.png')} icono="card" mensaje="Todavía no hay pagos. Registra el primero con «Registrar pago»" />
          ) : (
            ultimos.map((g) => (
              <View key={g.id} className="flex-row justify-between items-center mt-3">
                <View className="flex-1">
                  <Text className="text-ink font-semibold">{g.inquilino}</Text>
                  <Text className="text-slate-500 text-sm">{g.propiedad ?? '—'} · {g.periodo}</Text>
                </View>
                <Text className="text-ink font-bold mr-2">{formatearMonto(g.monto)}</Text>
                <Chip tono="exito" texto="Pagado" />
              </View>
            ))
          )}
        </Tarjeta>
      </View>
    </ScrollView>
  );
}
