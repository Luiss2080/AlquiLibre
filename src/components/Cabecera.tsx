import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Image, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores } from '../theme';

const ASPECTO = 1742 / 903;

/** Fondo con la ilustración de AlquiLibre visible a la derecha y degradado azul a la izquierda para el texto. */
export function FondoIlustrado({ alto, children }: { alto: number; children: ReactNode }) {
  return (
    <View style={{ height: alto, overflow: 'hidden', borderBottomLeftRadius: 28, borderBottomRightRadius: 28, backgroundColor: colores.profundo }}>
      <Image
        source={require('../../assets/images/cabeceras/login-hero.png')}
        resizeMode="cover"
        accessibilityElementsHidden
        style={{ position: 'absolute', right: 0, top: 0, height: alto, width: alto * ASPECTO }}
      />
      <LinearGradient
        colors={['rgba(30,58,138,0.96)', 'rgba(37,99,235,0.75)', 'rgba(14,165,233,0.05)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.3 }}
        style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
      />
      {children}
    </View>
  );
}

/** Cabecera para las pantallas principales (mismo estilo que Inicio). */
export function Cabecera({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  const { top } = useSafeAreaInsets();
  return (
    <FondoIlustrado alto={top + 120}>
      <View style={{ paddingTop: top + 16, paddingHorizontal: 20 }}>
        <Text className="text-white text-2xl font-extrabold">{titulo}</Text>
        {subtitulo ? <Text className="text-blue-100 mt-0.5">{subtitulo}</Text> : null}
      </View>
    </FondoIlustrado>
  );
}
