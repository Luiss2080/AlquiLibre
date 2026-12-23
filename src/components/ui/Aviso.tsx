import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { colores, espacios } from '../../ui/tokens';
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
      <View style={estilos.contenido} accessible accessibilityLabel={titulo ? `${titulo}. ${mensaje}` : mensaje}>
        {imagen ? (
          <Image source={imagen} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
        ) : (
          <IconoMarca icono={icono} tamano={64} />
        )}
        {titulo ? <Text style={estilos.titulo}>{titulo}</Text> : null}
        <Text style={estilos.mensaje}>{mensaje}</Text>
      </View>
      {accion && onAccion ? <BotonDegradado texto={accion} icono={iconoAccion} onPress={onAccion} style={estilos.boton} /> : null}
    </>
  );
  if (plano) return <View style={estilos.plano}>{contenido}</View>;
  return <Hoja style={estilos.hoja} relleno={espacios.xxl}>{contenido}</Hoja>;
}

const estilos = StyleSheet.create({
  hoja: { alignItems: 'stretch' },
  plano: { paddingVertical: espacios.l },
  contenido: { alignItems: 'center' },
  imagen: { width: 160, height: 160 },
  titulo: { marginTop: espacios.m, fontSize: 18, fontWeight: '800', color: colores.tinta, textAlign: 'center' },
  mensaje: { marginTop: espacios.xs, fontSize: 14.5, color: colores.gris, textAlign: 'center', lineHeight: 20 },
  boton: { marginTop: espacios.xl, alignSelf: 'stretch' },
});
