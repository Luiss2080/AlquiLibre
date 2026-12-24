import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatearMontoCorto } from '../../lib/format';
import { nombreMes } from '../../lib/saludo';
import { cambiarPreferencia } from '../../lib/preferencias';
import { marca } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { Aparece, Contador, Esqueleto, Hoja, useReducirMovimiento } from '../ui';

/** Barra de avance que se llena con animación al cargar. */
function BarraAvance({ avance }: { avance: number }) {
  const colores = useColores();
  const reducir = useReducirMovimiento();
  const [ancho] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reducir) ancho.setValue(avance);
    else Animated.timing(ancho, { toValue: avance, duration: 900, useNativeDriver: false }).start();
  }, [avance, ancho, reducir]);
  return (
    <View
      className="h-2.5 overflow-hidden rounded-full bg-linea"
      accessibilityLabel={`${avance} por ciento cobrado`}
    >
      {/* Animated.View no recibe className: el ancho animado y el color van en style. */}
      <Animated.View
        style={{
          height: '100%',
          borderRadius: 999,
          backgroundColor: colores.acento,
          width: ancho.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
        }}
      />
    </View>
  );
}

type Props = {
  cargado: boolean;
  verResumen: boolean;
  ocultarMontos: boolean;
  cobrado: number;
  esperado: number;
  pendiente: number;
  morosos: number;
  avance: number;
  monto: (n: number) => string;
};

/** Tarjeta principal del inicio: cobrado (o pendiente) del mes, avance y morosos. */
export function TarjetaResumen({
  cargado,
  verResumen,
  ocultarMontos,
  cobrado,
  esperado,
  pendiente,
  morosos,
  avance,
  monto,
}: Props) {
  const colores = useColores();
  const router = useRouter();
  const ahora = new Date();
  return (
    <Aparece>
      <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
        <View className="flex-row items-center gap-3">
          <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
          <View style={{ flex: 1 }}>
            <Text className="text-22 font-black text-tinta">AlquiLibre</Text>
            <Text className="text-13.5 text-gris">
              {verResumen ? 'Cobrado' : 'Falta cobrar'} en {nombreMes(ahora)}
            </Text>
          </View>
        </View>
        <View className="min-h-14 flex-row items-center justify-between gap-3">
          {!cargado ? (
            <Esqueleto ancho="60%" alto={44} radio={12} />
          ) : ocultarMontos ? (
            <Text
              className="text-44 font-black text-tinta tracking-[-1px]"
              accessibilityLabel="Monto oculto"
            >
              Bs •••
            </Text>
          ) : verResumen ? (
            <Contador
              valor={cobrado}
              formato={formatearMontoCorto}
              className="text-44 font-black text-tinta tracking-[-1px]"
              accessibilityLabel={`Cobrado: ${formatearMontoCorto(cobrado)} de ${formatearMontoCorto(esperado)}`}
            />
          ) : (
            // El encargado no ve los ingresos del dueño: ve lo que le falta cobrar.
            <Contador
              valor={pendiente}
              formato={formatearMontoCorto}
              className="text-44 font-black text-tinta tracking-[-1px]"
              accessibilityLabel={`Falta cobrar: ${formatearMontoCorto(pendiente)}`}
            />
          )}
          <Pressable
            onPress={() => cambiarPreferencia('ocultarMontos', !ocultarMontos)}
            accessibilityRole="button"
            accessibilityLabel={ocultarMontos ? 'Mostrar montos' : 'Ocultar montos'}
            hitSlop={10}
            className="h-11 w-11 items-center justify-center rounded-full bg-celeste-claro"
          >
            <Ionicons
              name={ocultarMontos ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color={colores.secundario}
            />
          </Pressable>
        </View>
        <BarraAvance avance={avance} />
        <Text className="text-13.5 text-gris">
          {verResumen
            ? `${avance}% de ${monto(esperado)} esperados este mes`
            : `${avance}% de los alquileres del mes ya cobrado`}
        </Text>
        <View className="flex-row gap-2 mt-1">
          <View className="flex-1 flex-row items-center gap-2.5 bg-fondo rounded-pildora py-2.5 px-3.5">
            <Ionicons
              name={verResumen ? 'time-outline' : 'pie-chart-outline'}
              size={22}
              color={colores.aviso}
            />
            <View>
              <Text className="text-12.5 text-gris">{verResumen ? 'Pendiente' : 'Avance'}</Text>
              <Text className="text-15 font-extrabold text-tinta">
                {verResumen ? monto(pendiente) : `${avance}%`}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/morosos')}
            accessibilityRole="button"
            accessibilityLabel={`Ver morosos: ${morosos}`}
            className="flex-1 flex-row items-center gap-2.5 bg-fondo rounded-pildora py-2.5 px-3.5"
          >
            <Ionicons name="warning-outline" size={22} color={colores.peligro} />
            <View>
              <Text className="text-12.5 text-gris">Morosos</Text>
              <Text className="text-15 font-extrabold text-tinta">{morosos} ›</Text>
            </View>
          </Pressable>
        </View>
      </Hoja>
    </Aparece>
  );
}

const estilos = StyleSheet.create({
  logo: { width: 56, height: 56, borderRadius: 16 },
});
