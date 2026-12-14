import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text } from 'react-native';

import { colores } from '../theme';

type Props = {
  texto: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario' | 'peligro';
  deshabilitado?: boolean;
};

export function Boton({ texto, onPress, variante = 'primario', deshabilitado }: Props) {
  const base = 'h-14 rounded-full items-center justify-center overflow-hidden';
  if (variante === 'primario') {
    return (
      <Pressable
        onPress={onPress}
        disabled={deshabilitado}
        accessibilityRole="button"
        accessibilityLabel={texto}
        className={`${base} ${deshabilitado ? 'opacity-50' : 'active:opacity-80'}`}
      >
        <LinearGradient
          colors={[colores.profundo, colores.secundario]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
        />
        <Text className="text-white font-bold text-base">{texto}</Text>
      </Pressable>
    );
  }
  const estilo =
    variante === 'peligro' ? 'bg-red-50 border border-red-300' : 'bg-white border border-slate-300';
  const color = variante === 'peligro' ? 'text-red-700' : 'text-ink';
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={texto}
      className={`${base} ${estilo} ${deshabilitado ? 'opacity-50' : 'active:opacity-80'}`}
    >
      <Text className={`font-bold text-base ${color}`}>{texto}</Text>
    </Pressable>
  );
}
