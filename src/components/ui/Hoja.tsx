import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { degradados, espacios } from '../../ui/tokens';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Clases de NativeWind extra (el relleno va en `relleno`, no aquí). */
  className?: string;
  /** Relleno interno; por defecto 16. */
  relleno?: number;
  /** Curva de acento en la esquina inferior derecha, como las tarjetas de CrucePass. */
  acento?: boolean;
};

/** Tarjeta blanca con esquinas de 24 y sombra suave (la «hoja» de CrucePass). */
export function Hoja({ children, style, className, relleno = espacios.l, acento }: Props) {
  return (
    <View
      className={`bg-superficie rounded-tarjeta shadow-hoja ${className ?? ''}`}
      style={[{ padding: relleno }, style]}
    >
      {acento ? (
        <View
          className="absolute top-0 left-0 right-0 bottom-0 rounded-tarjeta overflow-hidden"
          pointerEvents="none"
        >
          <LinearGradient
            colors={degradados.acento as unknown as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={estilos.curva}
          />
          <View className="absolute -right-36 -bottom-36 w-[210px] h-[210px] rounded-[105px] bg-superficie" />
        </View>
      ) : null}
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  // Arco verde: círculo con degradado y otro blanco corrido hacia la esquina; queda una media luna.
  curva: {
    position: 'absolute',
    right: -130,
    bottom: -130,
    width: 210,
    height: 210,
    borderRadius: 105,
  },
});
