import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { espacios, radios, sombra } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { IconoMarca, type VarianteIcono } from './IconoMarca';
import { Pulsa } from './Pulsa';

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  subtitulo?: string;
  onPress: () => void;
  variante?: VarianteIcono;
};

/** Tarjeta con ícono de marca, título y subtítulo, con curva de acento en la esquina (CrucePass). */
export function AccesoRapido({ icono, titulo, subtitulo, onPress, variante = 'acento' }: Props) {
  const colores = useColores();
  return (
    <Pulsa
      onPress={onPress}
      accessibilityLabel={subtitulo ? `${titulo} ${subtitulo}` : titulo}
      style={[estilos.tarjeta, { backgroundColor: colores.superficie }]}
    >
      <View
        className="absolute top-0 left-0 right-0 bottom-0 rounded-tarjeta overflow-hidden"
        pointerEvents="none"
      >
        <View className="absolute -bottom-[62px] -right-[46px] h-20 w-[110px] -rotate-[24deg] rounded-tl-[80px] bg-acento opacity-[0.9]" />
      </View>
      <IconoMarca icono={icono} tamano={52} variante={variante} />
      <Text className="mt-2 text-15 font-extrabold text-tinta text-center" numberOfLines={1}>
        {titulo}
      </Text>
      {subtitulo ? (
        <Text className="text-12.5 text-gris text-center mt-px" numberOfLines={1}>
          {subtitulo}
        </Text>
      ) : null}
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    flex: 1,
    minHeight: 132,
    paddingBottom: espacios.l,
    borderRadius: radios.tarjeta,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: espacios.m,
    paddingHorizontal: espacios.xs,
    ...sombra,
  },
});
