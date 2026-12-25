import { Ionicons } from '@expo/vector-icons';
import { Pressable, TextInput, View } from 'react-native';

import { useColores } from '../../ui/tema';

type Props = { valor: string; onCambiar: (texto: string) => void; placeholder?: string };

/** Campo de búsqueda en píldora con lupa y botón para borrar. */
export function Buscador({ valor, onCambiar, placeholder = 'Buscar' }: Props) {
  const colores = useColores();
  return (
    <View className="flex-row items-center bg-fondo rounded-pildora border-[1.5px] border-linea px-4 h-[50px]">
      <Ionicons name="search" size={20} color={colores.gris} />
      <TextInput
        value={valor}
        onChangeText={onCambiar}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        accessibilityLabel={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        className="flex-1 ml-2 text-15 text-tinta py-0 min-w-0 h-full"
      />
      {valor ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Borrar búsqueda"
          onPress={() => onCambiar('')}
          hitSlop={10}
        >
          <Ionicons name="close-circle" size={20} color={colores.gris} />
        </Pressable>
      ) : null}
    </View>
  );
}
