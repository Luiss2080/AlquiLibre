import { ActivityIndicator, Text } from 'react-native';

import { colores, espacios } from '../../ui/tokens';
import { Hoja } from './Hoja';

/** Hoja con indicador de carga; la base es local y rara vez se nota. */
export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <Hoja className="items-center" relleno={espacios.xxl}>
      <ActivityIndicator color={colores.secundario} size="large" />
      <Text className="mt-3 text-gris text-[14px]">{texto}</Text>
    </Hoja>
  );
}
