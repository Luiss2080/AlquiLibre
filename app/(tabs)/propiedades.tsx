import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '../../src/components/Chip';
import { EstadoVacio } from '../../src/components/EstadoVacio';
import { Fab } from '../../src/components/Fab';
import { Tarjeta } from '../../src/components/Tarjeta';
import { listarPropiedades, type PropiedadConEstado } from '../../src/db/propiedades';
import { formatearMonto } from '../../src/lib/format';
import { colores } from '../../src/theme';

export default function Propiedades() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const [lista, setLista] = useState<PropiedadConEstado[] | null>(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(() => {
    listarPropiedades(db).then(setLista).catch(() => setError(true));
  }, [db]);
  useFocusEffect(cargar);

  return (
    <View className="flex-1 bg-surface">
      <Text className="text-ink text-2xl font-bold px-4 pb-2" style={{ paddingTop: top + 16 }}>
        Propiedades
      </Text>
      {error ? (
        <EstadoVacio icono="alert-circle" mensaje="No se pudo cargar. Inténtalo de nuevo" accion="Reintentar" onAccion={() => { setError(false); cargar(); }} />
      ) : lista === null ? null : lista.length === 0 ? (
        <EstadoVacio imagen={require('../../assets/images/empty-propiedades.png')} icono="business" mensaje="Todavía no hay propiedades. Toca «+» para empezar" accion="Agregar propiedad" onAccion={() => router.push('/propiedad-form')} />
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(p) => String(p.id)}
          contentContainerClassName="px-4 gap-3 pb-40"
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: '/propiedad/[id]', params: { id: item.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${item.nombre}, ${item.inquilino_vigente ? 'ocupada' : 'libre'}`}
            >
              <Tarjeta className="flex-row items-center gap-3">
                <View className="w-12 h-12 rounded-2xl bg-blue-100 items-center justify-center">
                  <Ionicons name="business" size={24} color={colores.secundario} />
                </View>
                <View className="flex-1">
                  <Text className="text-ink font-bold text-base">{item.nombre}</Text>
                  <Text className="text-slate-500 text-sm" numberOfLines={1}>
                    {item.inquilino_vigente ?? item.direccion ?? 'Sin inquilino'}
                  </Text>
                </View>
                <View className="items-end gap-1">
                  <Text className="text-ink font-bold">{formatearMonto(item.monto_mensual)}</Text>
                  <Chip tono={item.inquilino_vigente ? 'exito' : 'aviso'} texto={item.inquilino_vigente ? 'Ocupada' : 'Libre'} />
                </View>
              </Tarjeta>
            </Pressable>
          )}
        />
      )}
      <Fab etiqueta="Agregar propiedad" onPress={() => router.push('/propiedad-form')} />
    </View>
  );
}
