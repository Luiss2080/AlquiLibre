import { StyleSheet, Text, View } from 'react-native';

import { colores, espacios } from '../../ui/tokens';

type Props = { etiqueta: string; valor: string; destacado?: boolean; separador?: boolean };

/** Fila «etiqueta · valor» para detalles y recibos. */
export function FilaDato({ etiqueta, valor, destacado, separador = true }: Props) {
  return (
    <View style={[estilos.fila, separador && estilos.separador]} accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <Text style={[estilos.valor, destacado && estilos.destacado]} selectable>
        {valor}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: espacios.m },
  separador: { borderBottomWidth: 1, borderBottomColor: colores.linea },
  etiqueta: { fontSize: 14, color: colores.gris, marginRight: espacios.m },
  valor: { flexShrink: 1, fontSize: 14.5, fontWeight: '700', color: colores.tinta, textAlign: 'right' },
  destacado: { fontSize: 16, fontWeight: '800' },
});
