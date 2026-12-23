import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { IconoMarca } from './IconoMarca';

type Props = {
  titulo: string;
  /** Línea gris debajo del título. */
  subtitulo?: string;
  /** Con ícono, el título va al lado de un ícono de marca (como «Tu actividad» de CrucePass). */
  icono?: keyof typeof Ionicons.glyphMap;
  /** Texto del enlace a la derecha, por ejemplo «Ver todo». */
  accion?: string;
  onAccion?: () => void;
};

/** Título de sección con la barra vertical de acento o con ícono de marca. */
export function TituloSeccion({ titulo, subtitulo, icono, accion, onAccion }: Props) {
  return (
    <View className="mt-1 flex-row items-center">
      {icono ? <IconoMarca icono={icono} tamano={44} variante="acento" /> : <View className="mr-2 h-[22px] w-1 rounded-sm bg-acento" />}
      <View className={`flex-1 ${icono ? 'ml-3' : ''}`}>
        <Text accessibilityRole="header" className="text-[17px] font-extrabold text-tinta">
          {titulo}
        </Text>
        {subtitulo ? <Text className="mt-px text-[13px] text-gris">{subtitulo}</Text> : null}
      </View>
      {accion && onAccion ? (
        <Pressable accessibilityRole="button" onPress={onAccion} hitSlop={8} className="rounded-pildora border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1.5">
          <Text className="text-[13px] font-extrabold text-acento-oscuro">{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
