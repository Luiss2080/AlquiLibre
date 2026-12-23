import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colores, espacios, radios } from '../../ui/tokens';

type Props = { valor: string; onCambiar: (texto: string) => void; placeholder?: string };

/** Campo de búsqueda en píldora con lupa y botón para borrar. */
export function Buscador({ valor, onCambiar, placeholder = 'Buscar' }: Props) {
  return (
    <View style={estilos.caja}>
      <Ionicons name="search" size={20} color={colores.gris} />
      <TextInput
        value={valor}
        onChangeText={onCambiar}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        accessibilityLabel={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        style={estilos.entrada}
      />
      {valor ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" onPress={() => onCambiar('')} hitSlop={10}>
          <Ionicons name="close-circle" size={20} color={colores.gris} />
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colores.fondo,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    borderColor: colores.linea,
    paddingHorizontal: espacios.l,
    height: 50,
  },
  entrada: { flex: 1, marginLeft: espacios.s, fontSize: 15, color: colores.tinta, paddingVertical: 0, minWidth: 0, height: '100%' },
});
