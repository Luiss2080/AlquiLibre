import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

const TONOS = {
  aviso: 'bg-amber-100 text-amber-800',
  peligro: 'bg-red-100 text-red-700',
  exito: 'bg-emerald-100 text-emerald-700',
} as const;

const COLOR_ICONO = { aviso: '#92400e', peligro: '#b91c1c', exito: '#047857' } as const;

export function Chip({ texto, tono, icono }: { texto: string; tono: keyof typeof TONOS; icono?: keyof typeof Ionicons.glyphMap }) {
  const [fondo, color] = TONOS[tono].split(' ');
  return (
    <View className={`px-3 py-1 rounded-full flex-row items-center gap-1 ${fondo}`}>
      {icono ? <Ionicons name={icono} size={14} color={COLOR_ICONO[tono]} /> : null}
      <Text className={`text-xs font-semibold ${color}`}>{texto}</Text>
    </View>
  );
}
