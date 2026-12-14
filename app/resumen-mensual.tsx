import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import { Stack, useFocusEffect } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { Boton } from '../src/components/Boton';
import { Chip } from '../src/components/Chip';
import { Tarjeta } from '../src/components/Tarjeta';
import { datosParaResumen } from '../src/db/pagos';
import { aCSV } from '../src/lib/csv';
import { formatearMonto } from '../src/lib/format';
import { resumenMes, ultimosPeriodos, type FilaMes } from '../src/lib/resumen';
import { colores } from '../src/theme';

type Datos = Awaited<ReturnType<typeof datosParaResumen>>;

export default function ResumenMensual() {
  const db = useSQLiteContext();
  const periodos = ultimosPeriodos(6);
  const [indice, setIndice] = useState(0);
  const [datos, setDatos] = useState<Datos | null>(null);

  useFocusEffect(
    useCallback(() => {
      datosParaResumen(db).then(setDatos);
    }, [db]),
  );

  const filas: FilaMes[] = datos ? periodos.map((p) => resumenMes(p, datos.inquilinos, datos.pagos)) : [];
  const actual = filas[indice];
  const avance = actual && actual.esperado > 0 ? Math.min(100, Math.round((actual.cobrado / actual.esperado) * 100)) : 0;

  async function exportar() {
    if (!datos) return;
    try {
      const csv = aCSV(
        ['Período', 'Fecha', 'Inquilino', 'Propiedad', 'Monto'],
        datos.pagos.map((p) => [p.periodo, p.fecha, p.inquilino, p.propiedad, p.monto]),
      );
      const archivo = new File(Paths.cache, 'alquilibre-pagos.csv');
      if (archivo.exists) archivo.delete();
      archivo.create();
      archivo.write(csv);
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(archivo.uri, { mimeType: 'text/csv', dialogTitle: 'Pagos de AlquiLibre' });
    } catch {
      Alert.alert('Error', 'No se pudo exportar. Inténtalo de nuevo');
    }
  }

  return (
    <ScrollView className="flex-1 bg-surface" contentContainerClassName="p-4 gap-4 pb-10">
      <Stack.Screen options={{ title: 'Resumen mensual' }} />
      <View className="flex-row items-center justify-between">
        <Pressable onPress={() => setIndice((i) => Math.min(i + 1, periodos.length - 1))} accessibilityRole="button" accessibilityLabel="Mes anterior" className="w-11 h-11 rounded-full bg-white items-center justify-center">
          <Ionicons name="chevron-back" size={22} color={colores.secundario} />
        </Pressable>
        <Text className="text-ink text-xl font-bold">{periodos[indice]}</Text>
        <Pressable onPress={() => setIndice((i) => Math.max(i - 1, 0))} accessibilityRole="button" accessibilityLabel="Mes siguiente" className="w-11 h-11 rounded-full bg-white items-center justify-center">
          <Ionicons name="chevron-forward" size={22} color={colores.secundario} />
        </Pressable>
      </View>

      {!datos || !actual ? null : actual.esperado === 0 && actual.cobrado === 0 ? (
        <Tarjeta><Text className="text-slate-500">Todavía no hay nada acá en este mes. Registra pagos para ver el resumen.</Text></Tarjeta>
      ) : (
        <Tarjeta className="gap-3">
          <Text className="text-slate-500 font-semibold">Cobrado vs esperado</Text>
          <Text className="text-ink text-4xl font-extrabold">{formatearMonto(actual.cobrado)}</Text>
          <Text className="text-slate-500">de {formatearMonto(actual.esperado)} esperados</Text>
          <View className="flex-row items-center gap-3">
            <View className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <View className="h-full bg-accent-500 rounded-full" style={{ width: `${avance}%` }} />
            </View>
            <Text className="text-accent-500 font-bold">{avance}%</Text>
          </View>
          <View className="flex-row gap-2 flex-wrap">
            <Chip tono="aviso" texto={`Pendiente: ${formatearMonto(actual.pendiente)}`} />
            <Chip tono="peligro" texto={`Morosos: ${actual.morosos}`} />
          </View>
        </Tarjeta>
      )}

      <Text className="text-ink text-lg font-bold">Últimos 6 meses</Text>
      <Tarjeta className="gap-3">
        {filas.map((f, i) => (
          <Pressable key={f.periodo} onPress={() => setIndice(i)} accessibilityRole="button" className="flex-row justify-between items-center">
            <Text className={`font-semibold ${i === indice ? 'text-brand-600' : 'text-ink'}`}>{f.periodo}</Text>
            <Text className="text-slate-500 text-sm">{formatearMonto(f.cobrado)} / {formatearMonto(f.esperado)}</Text>
          </Pressable>
        ))}
      </Tarjeta>
      <Boton texto="Exportar pagos (CSV)" variante="secundario" onPress={exportar} deshabilitado={!datos || datos.pagos.length === 0} />
    </ScrollView>
  );
}
