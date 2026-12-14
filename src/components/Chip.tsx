import { Text, View } from 'react-native';

const TONOS = {
  aviso: 'bg-amber-100 text-amber-800',
  peligro: 'bg-red-100 text-red-700',
  exito: 'bg-emerald-100 text-emerald-700',
} as const;

export function Chip({ texto, tono }: { texto: string; tono: keyof typeof TONOS }) {
  const [fondo, color] = TONOS[tono].split(' ');
  return (
    <View className={`px-3 py-1 rounded-full ${fondo}`}>
      <Text className={`text-xs font-semibold ${color}`}>{texto}</Text>
    </View>
  );
}
