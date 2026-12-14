import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores } from '../theme';

/** Cabecera azul con degradado para las pantallas principales (mismo estilo que Inicio). */
export function Cabecera({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  const { top } = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={[colores.profundo, colores.secundario, colores.primario]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ paddingTop: top + 16, paddingHorizontal: 20, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}
    >
      <View>
        <Text className="text-white text-2xl font-extrabold">{titulo}</Text>
        {subtitulo ? <Text className="text-blue-100 mt-0.5">{subtitulo}</Text> : null}
      </View>
    </LinearGradient>
  );
}
