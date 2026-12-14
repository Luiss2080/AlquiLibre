import * as Print from 'expo-print';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';

import { Boton } from '../../src/components/Boton';
import { Tarjeta } from '../../src/components/Tarjeta';
import { datosDeRecibo } from '../../src/db/pagos';
import { formatearMonto } from '../../src/lib/format';
import { fechaLegible, formatearNumeroRecibo, htmlRecibo, mensajeWhatsApp, type DatosRecibo } from '../../src/lib/recibo';

type Datos = DatosRecibo & { telefono: string | null };

export default function Recibo() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [d, setD] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    datosDeRecibo(db, Number(id)).then(setD).catch(() => setError(true));
  }, [db, id]);

  async function compartir() {
    if (!d) return;
    setGenerando(true);
    try {
      const { uri } = await Print.printToFileAsync({ html: htmlRecibo(d) });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `Recibo ${formatearNumeroRecibo(d.numero)}` });
      } else {
        Alert.alert('No disponible', 'Este teléfono no permite compartir archivos');
      }
    } catch {
      Alert.alert('Error', 'No se pudo generar el recibo. Inténtalo de nuevo');
    } finally {
      setGenerando(false);
    }
  }

  if (error) {
    return (
      <View className="flex-1 bg-surface p-4">
        <Stack.Screen options={{ title: 'Recibo' }} />
        <Text className="text-slate-500">No se pudo cargar. Inténtalo de nuevo</Text>
      </View>
    );
  }
  if (!d) return <Stack.Screen options={{ title: 'Recibo' }} />;

  const fila = (k: string, v: string) => (
    <View className="flex-row justify-between py-2 border-b border-slate-100">
      <Text className="text-slate-500">{k}</Text>
      <Text className="text-ink font-semibold flex-1 text-right ml-4">{v}</Text>
    </View>
  );

  return (
    <ScrollView className="flex-1 bg-surface" contentContainerClassName="p-4 gap-4">
      <Stack.Screen options={{ title: `Recibo ${formatearNumeroRecibo(d.numero)}` }} />
      <Tarjeta decorada>
        <Text className="text-brand-800 text-lg font-extrabold">{formatearNumeroRecibo(d.numero)}</Text>
        {fila('Fecha', fechaLegible(d.fecha))}
        {fila('Inquilino', d.inquilino)}
        {fila('Propiedad', d.propiedad)}
        {fila('Período', d.periodo)}
        {fila('Saldo pendiente', formatearMonto(d.saldoPendiente))}
        <Text className="text-ink text-3xl font-extrabold text-right mt-4">{formatearMonto(d.monto)}</Text>
      </Tarjeta>
      <Boton texto={generando ? 'Generando…' : 'Compartir PDF'} onPress={compartir} deshabilitado={generando} />
      {d.telefono ? (
        <Boton
          texto="Avisar por WhatsApp"
          variante="secundario"
          onPress={() => Linking.openURL(`https://wa.me/${d.telefono}?text=${encodeURIComponent(mensajeWhatsApp(d))}`)}
        />
      ) : null}
    </ScrollView>
  );
}
