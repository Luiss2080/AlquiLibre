import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EstadoVacio } from '../../src/components/EstadoVacio';
import { Tarjeta } from '../../src/components/Tarjeta';
import { listarInquilinosVigentes } from '../../src/db/inquilinos';
import { colores } from '../../src/theme';

type Fila = Awaited<ReturnType<typeof listarInquilinosVigentes>>[number];

export default function Inquilinos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const [lista, setLista] = useState<Fila[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      listarInquilinosVigentes(db).then(setLista);
    }, [db]),
  );

  return (
    <View className="flex-1 bg-surface">
      <Text className="text-ink text-2xl font-bold px-4 pb-2" style={{ paddingTop: top + 16 }}>
        Inquilinos
      </Text>
      {lista === null ? null : lista.length === 0 ? (
        <EstadoVacio icono="people" mensaje="Todavía no hay inquilinos. Asigna uno desde una propiedad" accion="Ir a propiedades" onAccion={() => router.push('/propiedades')} />
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(i) => String(i.id)}
          contentContainerClassName="px-4 gap-3 pb-40"
          renderItem={({ item }) => (
            <Pressable
              onPress={() => item.propiedad_id && router.push({ pathname: '/propiedad/[id]', params: { id: item.propiedad_id } })}
              accessibilityRole="button"
              accessibilityLabel={`${item.nombre}, ${item.propiedad ?? 'sin propiedad'}`}
            >
              <Tarjeta className="flex-row items-center gap-3">
                <View className="w-12 h-12 rounded-full bg-blue-100 items-center justify-center">
                  <Ionicons name="person" size={24} color={colores.secundario} />
                </View>
                <View className="flex-1">
                  <Text className="text-ink font-bold text-base">{item.nombre}</Text>
                  <Text className="text-slate-500 text-sm">{item.propiedad ?? 'Sin propiedad'}</Text>
                </View>
                <Text className="text-slate-500 text-sm">Cobro día {item.dia_cobro}</Text>
              </Tarjeta>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}
