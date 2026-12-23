import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, type StyleProp, type TextStyle } from 'react-native';

import { useReducirMovimiento } from './movimiento';

type Props = {
  valor: number;
  /** Convierte el número en texto (por ejemplo, formatearMontoCorto). */
  formato?: (n: number) => string;
  style?: StyleProp<TextStyle>;
  /** Clases de NativeWind para el texto. */
  className?: string;
  duracion?: number;
  accessibilityLabel?: string;
};

/** Número que sube desde el valor anterior hasta el nuevo, como los saldos de CrucePass. */
export function Contador({ valor, formato = (n) => String(Math.round(n)), style, className, duracion = 900, accessibilityLabel }: Props) {
  const reducir = useReducirMovimiento();
  const [anim] = useState(() => new Animated.Value(0));
  const [mostrado, setMostrado] = useState(reducir ? valor : 0);
  const anterior = useRef(0);

  useEffect(() => {
    if (reducir) {
      setMostrado(valor);
      anterior.current = valor;
      return;
    }
    const desde = anterior.current;
    anim.setValue(0);
    const id = anim.addListener(({ value }) => setMostrado(desde + (valor - desde) * value));
    const a = Animated.timing(anim, { toValue: 1, duration: duracion, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    a.start(() => {
      anterior.current = valor;
      setMostrado(valor);
    });
    return () => {
      a.stop();
      anim.removeListener(id);
      anterior.current = valor;
    };
  }, [valor, reducir, anim, duracion]);

  return (
    <Text className={className} style={style} accessibilityLabel={accessibilityLabel ?? formato(valor)}>
      {formato(mostrado === valor ? valor : Math.round(mostrado))}
    </Text>
  );
}
