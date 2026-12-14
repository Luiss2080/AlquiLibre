import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text } from 'react-native';

import { colores } from '../theme';

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  subtitulo: string;
  onPress: () => void;
};

export function AccesoRapido({ icono, titulo, subtitulo, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${titulo}. ${subtitulo}`}
      className="flex-1 bg-white rounded-2xl py-3 px-1 items-center gap-0.5 shadow-md active:opacity-80"
    >
      <LinearGradient
        colors={[colores.primario, colores.secundario]}
        style={{ width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}
      >
        <Ionicons name={icono} size={24} color={colores.blanco} />
      </LinearGradient>
      <Text className="text-ink font-bold text-[13px] text-center">{titulo}</Text>
      <Text className="text-slate-500 text-[11px] text-center">{subtitulo}</Text>
    </Pressable>
  );
}
