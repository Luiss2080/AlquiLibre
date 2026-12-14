import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Linking, Text, View } from 'react-native';

import { Boton } from '../src/components/Boton';
import { Chip } from '../src/components/Chip';
import { EstadoVacio } from '../src/components/EstadoVacio';
import { Tarjeta } from '../src/components/Tarjeta';
import { listarCobros, type Cobro } from '../src/db/pagos';
import { formatearMonto } from '../src/lib/format';

function mensajeCobro(c: Cobro): string {
  return `Hola ${c.nombre}, te recuerdo el alquiler de ${c.propiedad}. Saldo pendiente: ${formatearMonto(c.saldo)}. Gracias.`;
}

export default function Morosos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [lista, setLista] = useState<Cobro[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      listarCobros(db).then((c) => setLista(c.filter((x) => x.moroso).sort((a, b) => b.diasAtraso - a.diasAtraso)));
    }, [db]),
  );

  return (
    <View className="flex-1 bg-surface">
      <Stack.Screen options={{ title: 'Morosos' }} />
      {lista === null ? null : lista.length === 0 ? (
        <EstadoVacio icono="checkmark-circle" mensaje="Nadie está atrasado este mes" />
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(c) => String(c.inquilinoId)}
          contentContainerClassName="p-4 gap-3"
          renderItem={({ item }) => (
            <Tarjeta className="gap-2">
              <View className="flex-row justify-between items-center">
                <Text className="text-ink font-bold text-base">{item.nombre}</Text>
                <Chip tono="peligro" texto={`${item.diasAtraso} ${item.diasAtraso === 1 ? 'día' : 'días'} de atraso`} />
              </View>
              <Text className="text-slate-500">{item.propiedad} · cobro el día {item.diaCobro}</Text>
              <Text className="text-ink font-extrabold text-xl">Saldo {formatearMonto(item.saldo)}</Text>
              {item.contratoVencido ? <Chip tono="aviso" texto="Contrato vencido" /> : null}
              <View className="gap-2 mt-1">
                <Boton texto="Registrar pago" variante="secundario" onPress={() => router.push({ pathname: '/registrar-pago', params: { inquilinoId: item.inquilinoId } })} />
                {item.telefono ? (
                  <Boton texto="Cobrar por WhatsApp" onPress={() => Linking.openURL(`https://wa.me/${item.telefono}?text=${encodeURIComponent(mensajeCobro(item))}`)} />
                ) : null}
              </View>
            </Tarjeta>
          )}
        />
      )}
    </View>
  );
}
