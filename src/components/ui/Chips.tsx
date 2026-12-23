import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colores, radios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { Pulsa } from './Pulsa';

export type OpcionChip<T extends string> = {
  valor: T;
  texto: string;
  icono?: keyof typeof Ionicons.glyphMap;
};

type Props<T extends string> = {
  opciones: OpcionChip<T>[];
  /** Opción elegida; null si ninguna. */
  valor: T | null;
  onCambiar: (valor: T) => void;
  etiqueta?: string;
};

/** Fila de chips para elegir una opción (filtros, métodos, períodos). Pasa de línea si no cabe. */
export function Chips<T extends string>({ opciones, valor, onCambiar, etiqueta }: Props<T>) {
  const colores = useColores();
  return (
    <View
      className="flex-row flex-wrap gap-2"
      accessibilityRole="radiogroup"
      accessibilityLabel={etiqueta}
    >
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <Pulsa
            key={o.valor}
            accessibilityRole="radio"
            accessibilityState={{ selected: activo }}
            accessibilityLabel={o.texto}
            onPress={() => onCambiar(o.valor)}
            style={[[estilos.chip, { backgroundColor: colores.superficie, borderColor: colores.linea }], activo && estilos.activo]}
          >
            <View className="flex-row items-center gap-1.5">
              {o.icono ? (
                <Ionicons
                  name={o.icono}
                  size={15}
                  color={activo ? colores.blanco : colores.secundario}
                />
              ) : null}
              <Text className={`text-13.5 font-bold ${activo ? 'text-white' : 'text-tinta'}`}>
                {o.texto}
              </Text>
            </View>
          </Pulsa>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  activo: { backgroundColor: colores.secundario, borderColor: colores.secundario },
});
