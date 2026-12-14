import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { colores } from '../theme';
import { Boton } from './Boton';

type Props = { icono: keyof typeof Ionicons.glyphMap; mensaje: string; accion?: string; onAccion?: () => void };

export function EstadoVacio({ icono, mensaje, accion, onAccion }: Props) {
  return (
    <View className="items-center gap-3 py-10 px-6">
      <View className="w-20 h-20 rounded-full bg-blue-100 items-center justify-center">
        <Ionicons name={icono} size={38} color={colores.secundario} />
      </View>
      <Text className="text-slate-500 text-center">{mensaje}</Text>
      {accion && onAccion ? (
        <View className="self-stretch">
          <Boton texto={accion} onPress={onAccion} />
        </View>
      ) : null}
    </View>
  );
}
