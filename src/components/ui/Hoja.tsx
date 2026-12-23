import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colores, degradados, espacios, radios, sombra } from '../../ui/tokens';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Relleno interno; por defecto 16. */
  relleno?: number;
  /** Curva de acento en la esquina inferior derecha, como las tarjetas de CrucePass. */
  acento?: boolean;
};

/** Tarjeta blanca con esquinas de 24 y sombra suave (la «hoja» de CrucePass). */
export function Hoja({ children, style, relleno = espacios.l, acento }: Props) {
  return (
    <View style={[estilos.hoja, { padding: relleno }, style]}>
      {acento ? (
        <View style={estilos.recorte} pointerEvents="none">
          <LinearGradient colors={degradados.acento as unknown as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.curva} />
          <View style={estilos.tapa} />
        </View>
      ) : null}
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  hoja: {
    backgroundColor: colores.blanco,
    borderRadius: radios.tarjeta,
    ...sombra,
  },
  // La curva va recortada por una vista con el mismo radio que la hoja.
  recorte: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radios.tarjeta, overflow: 'hidden' },
  // Arco verde: círculo con degradado y otro blanco corrido hacia la esquina; queda una media luna.
  curva: { position: 'absolute', right: -130, bottom: -130, width: 210, height: 210, borderRadius: 105 },
  tapa: { position: 'absolute', right: -144, bottom: -144, width: 210, height: 210, borderRadius: 105, backgroundColor: colores.blanco },
});
