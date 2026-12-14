import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccesoRapido } from '../../src/components/AccesoRapido';
import { Chip } from '../../src/components/Chip';
import { Tarjeta } from '../../src/components/Tarjeta';
import { formatearMonto } from '../../src/lib/format';
import { nombreMes, saludoPorHora } from '../../src/lib/saludo';
import { NOMBRE, colores } from '../../src/theme';

export default function Inicio() {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const ahora = new Date();
  // Fase 3 reemplaza estos ceros por consultas reales.
  const cobrado = 0;
  const pendiente = 0;
  const morosos = 0;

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
            <Chip tono="peligro" texto={`Morosos: ${morosos}`} />
          </View>
          <View className="h-2.5 bg-slate-200 rounded-full mt-4 overflow-hidden">
            <View className="h-full bg-accent-500 rounded-full" style={{ width: '0%' }} />
          </View>
        </Tarjeta>

        <View className="flex-row gap-3">
          <AccesoRapido icono="card" titulo="Registrar pago" subtitulo="Cobro del mes" onPress={() => router.push('/propiedades')} />
          <AccesoRapido icono="person-add" titulo="Nuevo inquilino" subtitulo="Agregar contrato" onPress={() => router.push('/inquilinos')} />
          <AccesoRapido icono="document-text" titulo="Ver recibos" subtitulo="PDF y WhatsApp" onPress={() => router.push('/propiedades')} />
        </View>

        <Tarjeta>
          <View className="flex-row items-center gap-2">
            <Ionicons name="calendar-outline" size={22} color={colores.secundario} />
            <Text className="text-ink text-lg font-bold">Próximos vencimientos</Text>
          </View>
          <Text className="text-slate-500 mt-3">Todavía no hay nada acá. Toca «+» para empezar</Text>
        </Tarjeta>

        <Tarjeta>
          <View className="flex-row items-center gap-2">
            <Ionicons name="layers-outline" size={22} color={colores.secundario} />
            <Text className="text-ink text-lg font-bold">Últimos pagos</Text>
          </View>
          <Text className="text-slate-500 mt-3">Todavía no hay nada acá. Toca «+» para empezar</Text>
        </Tarjeta>
      </View>
    </ScrollView>
  );
}
