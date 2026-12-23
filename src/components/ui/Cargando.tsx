import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { colores, espacios } from '../../ui/tokens';
import { Hoja } from './Hoja';

/** Hoja con indicador de carga; la base es local y rara vez se nota. */
export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <Hoja style={estilos.hoja} relleno={espacios.xxl}>
      <ActivityIndicator color={colores.secundario} size="large" />
      <Text style={estilos.texto}>{texto}</Text>
    </Hoja>
  );
}

const estilos = StyleSheet.create({
  hoja: { alignItems: 'center' },
  texto: { marginTop: espacios.m, color: colores.gris, fontSize: 14 },
});
