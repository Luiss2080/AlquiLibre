import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import { colores } from '../theme';

export function Fab({ onPress, etiqueta }: { onPress: () => void; etiqueta: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      className="absolute right-5 bottom-28 w-14 h-14 rounded-full bg-brand-600 items-center justify-center active:opacity-80"
      style={{ elevation: 6 }}
    >
      <Ionicons name="add" size={32} color={colores.blanco} />
    </Pressable>
  );
}
