import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Animated,
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';

import { espacios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { useReducirMovimiento } from './movimiento';
import { Pulsa } from './Pulsa';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

type Props = { pregunta: string; respuesta: string; abierto?: boolean; onAlternar?: () => void };

/** Pregunta frecuente que se despliega con animación y flecha que gira. */
export function Acordeon({ pregunta, respuesta, abierto: abiertoExterno, onAlternar }: Props) {
  const colores = useColores();
  const reducir = useReducirMovimiento();
  const [abiertoLocal, setAbiertoLocal] = useState(false);
  const abierto = abiertoExterno ?? abiertoLocal;
  const [giro] = useState(() => new Animated.Value(abierto ? 1 : 0));

  useEffect(() => {
    if (reducir) giro.setValue(abierto ? 1 : 0);
    else
      Animated.timing(giro, {
        toValue: abierto ? 1 : 0,
        duration: 220,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
  }, [abierto, giro, reducir]);

  function alternar() {
    if (!reducir)
      LayoutAnimation.configureNext(LayoutAnimation.create(220, 'easeInEaseOut', 'opacity'));
    if (onAlternar) onAlternar();
    else setAbiertoLocal((v) => !v);
  }

  return (
    <View className="border-b border-b-linea">
      <Pulsa
        onPress={alternar}
        accessibilityState={{ expanded: abierto }}
        accessibilityLabel={pregunta}
        style={estilos.cabeza}
      >
        <View className="flex-row items-center gap-3">
          <Text className="flex-1 text-15 font-extrabold text-tinta">{pregunta}</Text>
          <Animated.View
            style={{
              transform: [
                {
                  rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }),
                },
              ],
            }}
          >
            <Ionicons name="chevron-down" size={20} color={colores.secundario} />
          </Animated.View>
        </View>
      </Pulsa>
      {abierto ? (
        <Text className="text-14 leading-20 text-gris pb-3">{respuesta}</Text>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  cabeza: { paddingVertical: espacios.m },
});
