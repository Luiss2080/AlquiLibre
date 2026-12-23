import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colores, radios } from '../../ui/tokens';
import { useReducirMovimiento } from './movimiento';

export type AccionDeslizar = { texto: string; icono: keyof typeof Ionicons.glyphMap; color: string; alPresionar: () => void };

type Props = { children: ReactNode; acciones: AccionDeslizar[] };

const ANCHO_ACCION = 84;

/**
 * Fila que se desliza a la izquierda para mostrar acciones (como en las listas de CrucePass).
 * Las mismas acciones siempre están también en el menú de la fila, para quien no desliza.
 */
export function FilaDeslizable({ children, acciones }: Props) {
  const reducir = useReducirMovimiento();
  const [x] = useState(() => new Animated.Value(0));
  const abierta = useRef(false);
  const tope = -ANCHO_ACCION * acciones.length;
  const nativo = Platform.OS !== 'web';

  const mover = (a: number) => {
    abierta.current = a !== 0;
    if (reducir) x.setValue(a);
    else Animated.spring(x, { toValue: a, useNativeDriver: nativo, damping: 20, stiffness: 220 }).start();
  };

  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => {
        const base = abierta.current ? tope : 0;
        x.setValue(Math.max(tope - 20, Math.min(0, base + g.dx)));
      },
      onPanResponderRelease: (_, g) => {
        const base = abierta.current ? tope : 0;
        mover(base + g.dx < tope / 2 ? tope : 0);
      },
      onPanResponderTerminate: () => mover(abierta.current ? tope : 0),
    }),
  );

  return (
    <View style={estilos.envoltura}>
      <View style={estilos.acciones}>
        {acciones.map((a) => (
          <Pressable
            key={a.texto}
            accessibilityRole="button"
            accessibilityLabel={a.texto}
            onPress={() => {
              mover(0);
              a.alPresionar();
            }}
            style={[estilos.accion, { backgroundColor: a.color }]}
          >
            <Ionicons name={a.icono} size={22} color={colores.blanco} />
            <Text style={estilos.textoAccion} numberOfLines={1}>
              {a.texto}
            </Text>
          </Pressable>
        ))}
      </View>
      <Animated.View style={[estilos.frente, { transform: [{ translateX: x }] }]} {...pan.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

const estilos = StyleSheet.create({
  envoltura: { borderRadius: radios.boton, overflow: 'hidden' },
  acciones: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'flex-end' },
  accion: { width: ANCHO_ACCION, alignItems: 'center', justifyContent: 'center', gap: 4 },
  textoAccion: { color: colores.blanco, fontSize: 12, fontWeight: '800' },
  frente: { backgroundColor: colores.blanco },
});
