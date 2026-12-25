import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ANCHO_HOJA } from '../../ui/responsive';
import { espacios, radios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { IconoMarca, type VarianteIcono } from './IconoMarca';
import { useReducirMovimiento } from './movimiento';
import { Pulsa } from './Pulsa';

export type OpcionHojaDatos = {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  detalle?: string;
  onPress?: () => void;
  /** Acción destructiva (se pinta en rojo). */
  peligro?: boolean;
  /** Imagen de catálogo en lugar del ícono (por ejemplo, el tipo de propiedad). */
  imagen?: ImageSourcePropType;
  variante?: VarianteIcono;
  /** Elemento a la derecha en lugar de la flecha (por ejemplo, un chip o un monto). */
  derecha?: ReactNode;
  /** Marcada (para listas de selección). */
  marcada?: boolean;
};

/** Fila de opción con ícono de marca, texto, detalle y flecha. */
export function OpcionHoja({
  icono,
  texto,
  detalle,
  onPress,
  peligro,
  imagen,
  variante,
  derecha,
  marcada,
}: OpcionHojaDatos) {
  const colores = useColores();
  const cuerpo = (
    <>
      {peligro ? (
        <View className="w-11 h-11 rounded-icono bg-peligro-claro items-center justify-center">
          <Ionicons name={icono} size={22} color={colores.peligro} />
        </View>
      ) : imagen ? (
        <View className="w-[52px] h-[52px] rounded-icono bg-celeste-claro items-center justify-center">
          <Image
            source={imagen}
            style={estilos.imagen}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
        </View>
      ) : (
        <IconoMarca icono={icono} tamano={44} variante={variante} />
      )}
      <View className="flex-1 ml-3 mr-2">
        <Text
          className="text-15.5 font-extrabold text-tinta"
          style={peligro && { color: colores.peligro }}
          numberOfLines={1}
        >
          {texto}
        </Text>
        {detalle ? (
          <Text className="text-13 text-gris mt-0.5" numberOfLines={2}>
            {detalle}
          </Text>
        ) : null}
      </View>
      {derecha ??
        (marcada !== undefined ? (
          <Ionicons
            name={marcada ? 'checkmark-circle' : 'ellipse-outline'}
            size={24}
            color={marcada ? colores.acento : colores.linea}
          />
        ) : onPress ? (
          <Ionicons name="chevron-forward" size={20} color={colores.gris} />
        ) : null)}
    </>
  );
  if (!onPress) return <View className="flex-row items-center min-h-[60px] py-2">{cuerpo}</View>;
  return (
    <Pulsa
      onPress={onPress}
      accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto}
      accessibilityState={marcada !== undefined ? { selected: marcada } : undefined}
      style={estilos.opcion}
    >
      {cuerpo}
    </Pulsa>
  );
}

/** Separador fino entre opciones dentro de una hoja. */
export function Separador() {
  return <View className="h-px bg-linea ml-14" />;
}

type Props = {
  visible: boolean;
  titulo: string;
  opciones: OpcionHojaDatos[];
  onCerrar: () => void;
};

/**
 * Hoja que sube desde abajo con resorte y velo que se oscurece (como la de CrucePass).
 * Se mantiene montada mientras baja al cerrarse. En tablet tiene ancho máximo y va centrada.
 */
export function HojaDeslizante({
  visible,
  onCerrar,
  children,
}: {
  visible: boolean;
  onCerrar: () => void;
  children: ReactNode;
}) {
  const colores = useColores();
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [montada, setMontada] = useState(visible);
  const [progreso] = useState(() => new Animated.Value(0));
  const nativo = Platform.OS !== 'web';
  // Se monta en el mismo render en que se pide abrirla (sin efecto intermedio).
  if (visible && !montada) setMontada(true);
  if (!visible && montada && reducir) setMontada(false);

  useEffect(() => {
    if (visible) {
      if (reducir) progreso.setValue(1);
      else
        Animated.spring(progreso, {
          toValue: 1,
          useNativeDriver: nativo,
          damping: 18,
          stiffness: 180,
          mass: 0.9,
        }).start();
    } else if (montada) {
      if (reducir) progreso.setValue(0);
      else
        Animated.timing(progreso, { toValue: 0, duration: 200, useNativeDriver: nativo }).start(
          () => setMontada(false),
        );
    }
  }, [visible, montada, progreso, reducir, nativo]);

  return (
    <Modal visible={montada} transparent animationType="none" onRequestClose={onCerrar}>
      <View className="flex-1 justify-end">
        <Animated.View style={[estilos.velo, { opacity: progreso }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onCerrar}
            accessibilityLabel="Cerrar"
            accessibilityRole="button"
          />
        </Animated.View>
        <Animated.View
          style={[
            [estilos.hoja, { backgroundColor: colores.superficie }],
            { paddingBottom: bottom + espacios.l },
            {
              transform: [
                { translateY: progreso.interpolate({ inputRange: [0, 1], outputRange: [480, 0] }) },
              ],
            },
          ]}
        >
          <View className="self-center w-11 h-[5px] rounded-[3px] bg-linea" />
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

/** Hoja inferior con opciones. Tocar fuera o «Cancelar» la cierra. */
export function HojaApp({ visible, titulo, opciones, onCerrar }: Props) {
  return (
    <HojaDeslizante visible={visible} onCerrar={onCerrar}>
      <Text accessibilityRole="header" className="text-18 font-extrabold text-tinta my-4">
        {titulo}
      </Text>
      <ScrollView style={{ maxHeight: 460 }}>
        {opciones.map((o, i) => (
          <OpcionHoja
            key={o.texto + i}
            {...o}
            onPress={() => {
              onCerrar();
              o.onPress?.();
            }}
          />
        ))}
      </ScrollView>
      <Pressable accessibilityRole="button" onPress={onCerrar} className="mt-3 items-center py-3.5">
        <Text className="text-15 font-extrabold text-enlace">Cancelar</Text>
      </Pressable>
    </HojaDeslizante>
  );
}

const estilos = StyleSheet.create({
  velo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15,23,42,0.45)',
  },
  hoja: {
    width: '100%',
    maxWidth: ANCHO_HOJA,
    alignSelf: 'center',
    borderTopLeftRadius: radios.tarjeta,
    borderTopRightRadius: radios.tarjeta,
    paddingHorizontal: espacios.xl,
    paddingTop: espacios.m,
  },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    paddingVertical: espacios.s,
  },
  imagen: { width: 46, height: 46 },
});
