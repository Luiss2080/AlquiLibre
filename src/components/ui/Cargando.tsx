import { ActivityIndicator, Text } from 'react-native';

import { espacios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { Hoja } from './Hoja';

/** Hoja con indicador de carga; la base es local y rara vez se nota. */
export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  const colores = useColores();
  return (
    <Hoja className="items-center" relleno={espacios.xxl}>
      <ActivityIndicator color={colores.secundario} size="large" />
      <Text className="mt-3 text-gris text-14">{texto}</Text>
    </Hoja>
  );
}
