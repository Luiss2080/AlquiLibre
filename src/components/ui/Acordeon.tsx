import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, LayoutAnimation, Platform, StyleSheet, Text, UIManager, View } from 'react-native';

import { colores, espacios } from '../../ui/tokens';
import { useReducirMovimiento } from './movimiento';
import { Pulsa } from './Pulsa';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

type Props = { pregunta: string; respuesta: string; abierto?: boolean; onAlternar?: () => void };

/** Pregunta frecuente que se despliega con animación y flecha que gira. */
export function Acordeon({ pregunta, respuesta, abierto: abiertoExterno, onAlternar }: Props) {
  const reducir = useReducirMovimiento();
  const [abiertoLocal, setAbiertoLocal] = useState(false);
  const abierto = abiertoExterno ?? abiertoLocal;
  const [giro] = useState(() => new Animated.Value(abierto ? 1 : 0));

  useEffect(() => {
    if (reducir) giro.setValue(abierto ? 1 : 0);
    else Animated.timing(giro, { toValue: abierto ? 1 : 0, duration: 220, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [abierto, giro, reducir]);

  function alternar() {
    if (!reducir) LayoutAnimation.configureNext(LayoutAnimation.create(220, 'easeInEaseOut', 'opacity'));
    if (onAlternar) onAlternar();
    else setAbiertoLocal((v) => !v);
  }

  return (
    <View style={estilos.bloque}>
      <Pulsa onPress={alternar} accessibilityState={{ expanded: abierto }} accessibilityLabel={pregunta} style={estilos.cabeza}>
        <View style={estilos.fila}>
          <Text style={estilos.pregunta}>{pregunta}</Text>
          <Animated.View style={{ transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}>
            <Ionicons name="chevron-down" size={20} color={colores.secundario} />
          </Animated.View>
        </View>
      </Pulsa>
      {abierto ? <Text style={estilos.respuesta}>{respuesta}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { borderBottomWidth: 1, borderBottomColor: colores.linea },
  cabeza: { paddingVertical: espacios.m },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  pregunta: { flex: 1, fontSize: 15, fontWeight: '800', color: colores.tinta },
  respuesta: { fontSize: 14, lineHeight: 20, color: colores.gris, paddingBottom: espacios.m },
});
