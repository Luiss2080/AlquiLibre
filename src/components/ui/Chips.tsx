import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colores, espacios, radios } from '../../ui/tokens';
import { Pulsa } from './Pulsa';

export type OpcionChip<T extends string> = { valor: T; texto: string; icono?: keyof typeof Ionicons.glyphMap };

type Props<T extends string> = {
  opciones: OpcionChip<T>[];
  /** Opción elegida; null si ninguna. */
  valor: T | null;
  onCambiar: (valor: T) => void;
  etiqueta?: string;
};

/** Fila de chips para elegir una opción (filtros, métodos, períodos). Pasa de línea si no cabe. */
export function Chips<T extends string>({ opciones, valor, onCambiar, etiqueta }: Props<T>) {
  return (
    <View style={estilos.fila} accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <Pulsa
            key={o.valor}
            accessibilityRole="radio"
            accessibilityState={{ selected: activo }}
            accessibilityLabel={o.texto}
            onPress={() => onCambiar(o.valor)}
            style={[estilos.chip, activo && estilos.activo]}
          >
            <View style={estilos.contenido}>
              {o.icono ? <Ionicons name={o.icono} size={15} color={activo ? colores.blanco : colores.secundario} /> : null}
              <Text style={[estilos.texto, activo && estilos.textoActivo]}>{o.texto}</Text>
            </View>
          </Pulsa>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.s },
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: radios.pildora,
    backgroundColor: colores.blanco,
    borderWidth: 1.5,
    borderColor: colores.linea,
    justifyContent: 'center',
  },
  contenido: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  activo: { backgroundColor: colores.secundario, borderColor: colores.secundario },
  texto: { fontSize: 13.5, fontWeight: '700', color: colores.tinta },
  textoActivo: { color: colores.blanco },
});
