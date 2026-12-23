import { Ionicons } from '@expo/vector-icons';
import { Image, Text, View, type ImageSourcePropType } from 'react-native';

import { espacios } from '../../ui/tokens';
import { BotonDegradado } from './BotonDegradado';
import { Hoja } from './Hoja';
import { IconoMarca } from './IconoMarca';

type Props = {
  icono?: keyof typeof Ionicons.glyphMap;
  titulo?: string;
  mensaje: string;
  /** Texto del botón; si falta, no se muestra. */
  accion?: string;
  onAccion?: () => void;
  iconoAccion?: keyof typeof Ionicons.glyphMap;
  /** Ilustración del estado vacío; reemplaza al ícono. */
  imagen?: ImageSourcePropType;
  /** Sin hoja propia (cuando ya va dentro de una). */
  plano?: boolean;
};

/** Estado vacío o de error: ilustración, título, mensaje y una acción opcional. */
export function Aviso({ icono = 'information-circle-outline', titulo, mensaje, accion, onAccion, iconoAccion, imagen, plano }: Props) {
  const contenido = (
    <>
      <View className="items-center" accessible accessibilityLabel={titulo ? `${titulo}. ${mensaje}` : mensaje}>
        {imagen ? (
          <Image source={imagen} style={{ width: 160, height: 160 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        ) : (
          <IconoMarca icono={icono} tamano={64} />
        )}
        {titulo ? <Text className="mt-3 text-center text-lg font-extrabold text-tinta">{titulo}</Text> : null}
        <Text className="mt-1 text-center text-[14.5px] leading-5 text-gris">{mensaje}</Text>
      </View>
      {accion && onAccion ? <BotonDegradado texto={accion} icono={iconoAccion} onPress={onAccion} style={{ marginTop: espacios.xl, alignSelf: 'stretch' }} /> : null}
    </>
  );
  if (plano) return <View className="py-4">{contenido}</View>;
  return <Hoja style={{ alignItems: 'stretch' }} relleno={espacios.xxl}>{contenido}</Hoja>;
}
