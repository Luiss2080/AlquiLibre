import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ANCHO_HOJA } from '../../ui/responsive';
import { colores, espacios } from '../../ui/tokens';
import { useReducirMovimiento } from './movimiento';

export type DatosToast = {
  mensaje: string;
  tipo?: 'exito' | 'info' | 'error';
  /** Botón a la derecha, por ejemplo «Deshacer». */
  accion?: { texto: string; alPresionar: () => void };
  /** Milisegundos visible; por defecto 4000 (6000 si tiene acción). */
  duracion?: number;
};

const ICONO = { exito: 'checkmark-circle', info: 'information-circle', error: 'alert-circle' } as const;
const COLOR = { exito: '#34D399', info: '#7DD3FC', error: '#FCA5A5' } as const;

/** Aviso breve que entra desde abajo, se queda unos segundos y sale solo. */
export function Toast({ datos, onCerrar }: { datos: (DatosToast & { id: number }) | null; onCerrar: () => void }) {
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [progreso] = useState(() => new Animated.Value(0));
  const [visible, setVisible] = useState(datos);
  const nativo = Platform.OS !== 'web';

  useEffect(() => {
    if (!datos) return;
    setVisible(datos);
    progreso.setValue(reducir ? 1 : 0);
    if (!reducir) Animated.spring(progreso, { toValue: 1, useNativeDriver: nativo, damping: 16, stiffness: 200 }).start();
    const espera = setTimeout(onCerrar, datos.duracion ?? (datos.accion ? 6000 : 4000));
    return () => clearTimeout(espera);
  }, [datos, onCerrar, progreso, reducir, nativo]);

  useEffect(() => {
    if (datos || !visible) return;
    if (reducir) setVisible(null);
    else Animated.timing(progreso, { toValue: 0, duration: 180, useNativeDriver: nativo }).start(() => setVisible(null));
  }, [datos, visible, progreso, reducir, nativo]);

  if (!visible) return null;
  const tipo = visible.tipo ?? 'exito';
  return (
    <View pointerEvents="box-none" style={[estilos.capa, { bottom: bottom + 104 }]}>
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={[
          estilos.toast,
          {
            opacity: progreso,
            transform: [{ translateY: progreso.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
          },
        ]}
      >
        <Ionicons name={ICONO[tipo]} size={22} color={COLOR[tipo]} />
        <Text style={estilos.texto} numberOfLines={2}>
          {visible.mensaje}
        </Text>
        {visible.accion ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              visible.accion?.alPresionar();
              onCerrar();
            }}
          >
            <Text style={estilos.accion}>{visible.accion.texto}</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

const estilos = StyleSheet.create({
  capa: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: espacios.l },
  toast: {
    width: '100%',
    maxWidth: ANCHO_HOJA,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.m,
    backgroundColor: '#0F172A',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: espacios.l,
    shadowColor: '#0F172A',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 14,
  },
  texto: { flex: 1, color: colores.blanco, fontSize: 14.5, fontWeight: '600' },
  accion: { color: '#34D399', fontSize: 14.5, fontWeight: '900', textTransform: 'uppercase' },
});
