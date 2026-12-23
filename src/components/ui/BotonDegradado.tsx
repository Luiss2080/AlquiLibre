import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { degradados, radios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { FondoDegradado } from './FondoDegradado';
import { Pulsa } from './Pulsa';

type Props = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  cargando?: boolean;
  deshabilitado?: boolean;
  style?: StyleProp<ViewStyle>;
  /** «acento» (verde) para acciones de cobro; «peligro» (rojo) para acciones destructivas. */
  variante?: 'marca' | 'acento' | 'peligro';
};

/** Botón principal en píldora con el degradado de marca. */
export function BotonDegradado({
  texto,
  onPress,
  icono,
  cargando,
  deshabilitado,
  style,
  variante = 'marca',
}: Props) {
  const colores = useColores();
  const inactivo = deshabilitado || cargando;
  const fondo =
    variante === 'acento'
      ? degradados.acento
      : variante === 'peligro'
        ? degradados.peligro
        : degradados.boton;
  return (
    <Pulsa
      onPress={onPress}
      disabled={inactivo}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!inactivo, busy: !!cargando }}
      style={[estilos.boton, inactivo && estilos.inactivo, style]}
    >
      <FondoDegradado colores={fondo} radio={radios.pildora} horizontal />
      <View className="flex-row items-center justify-center px-4">
        {cargando ? (
          <ActivityIndicator color={colores.blanco} />
        ) : (
          <>
            {icono ? (
              <Ionicons name={icono} size={21} color={colores.blanco} style={estilos.icono} />
            ) : null}
            <Text className="text-white text-16 font-extrabold">{texto}</Text>
          </>
        )}
      </View>
    </Pulsa>
  );
}

type PropsContorno = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  deshabilitado?: boolean;
  style?: StyleProp<ViewStyle>;
  /** «peligro» pinta el borde y el texto en rojo. */
  peligro?: boolean;
};

/** Botón secundario en píldora con borde. */
export function BotonContorno({
  texto,
  onPress,
  icono,
  deshabilitado,
  style,
  peligro,
}: PropsContorno) {
  const colores = useColores();
  const color = peligro ? colores.peligro : colores.secundario;
  return (
    <Pulsa
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!deshabilitado }}
      style={[
        estilos.contorno,
        {
          borderColor: peligro ? (colores.oscuro ? '#7F1D1D' : '#FECACA') : colores.oscuro ? '#1E3A8A' : '#BFDBFE',
          backgroundColor: peligro ? colores.peligroSuave : colores.superficie,
        },
        deshabilitado && estilos.inactivo,
        style,
      ]}
    >
      <View className="flex-row items-center justify-center px-4">
        {icono ? <Ionicons name={icono} size={20} color={color} style={estilos.icono} /> : null}
        <Text className="text-white text-16 font-extrabold" style={{ color }}>
          {texto}
        </Text>
      </View>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  boton: { height: 54, borderRadius: radios.pildora, overflow: 'hidden', justifyContent: 'center' },
  contorno: {
    height: 54,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  inactivo: { opacity: 0.55 },
  icono: { marginRight: 8 },
});
