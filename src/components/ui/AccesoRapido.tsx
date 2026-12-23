import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colores, espacios, radios, sombra } from '../../ui/tokens';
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
  return (
    <Pulsa onPress={onPress} accessibilityLabel={subtitulo ? `${titulo} ${subtitulo}` : titulo} style={estilos.tarjeta}>
      <View style={estilos.recorte} pointerEvents="none">
        <View style={estilos.curva} />
      </View>
      <IconoMarca icono={icono} tamano={52} variante={variante} />
      <Text style={estilos.titulo} numberOfLines={1}>
        {titulo}
      </Text>
      {subtitulo ? (
        <Text style={estilos.subtitulo} numberOfLines={1}>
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
    backgroundColor: colores.blanco,
    borderRadius: radios.tarjeta,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: espacios.m,
    paddingHorizontal: espacios.xs,
    ...sombra,
  },
  recorte: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radios.tarjeta, overflow: 'hidden' },
  curva: {
    position: 'absolute',
    right: -46,
    bottom: -62,
    width: 110,
    height: 80,
    borderTopLeftRadius: 80,
    backgroundColor: colores.acento,
    opacity: 0.9,
    transform: [{ rotate: '-24deg' }],
  },
  titulo: { marginTop: espacios.s, fontSize: 15, fontWeight: '800', color: colores.tinta, textAlign: 'center' },
  subtitulo: { fontSize: 12.5, color: colores.gris, textAlign: 'center', marginTop: 1 },
});
