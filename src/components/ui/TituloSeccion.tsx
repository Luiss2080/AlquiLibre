import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colores, espacios, tipografia } from '../../ui/tokens';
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
    <View style={estilos.fila}>
      {icono ? <IconoMarca icono={icono} tamano={44} variante="acento" /> : <View style={estilos.barra} />}
      <View style={[estilos.textos, icono && { marginLeft: espacios.m }]}>
        <Text accessibilityRole="header" style={estilos.titulo}>
          {titulo}
        </Text>
        {subtitulo ? <Text style={estilos.subtitulo}>{subtitulo}</Text> : null}
      </View>
      {accion && onAccion ? (
        <Pressable accessibilityRole="button" onPress={onAccion} hitSlop={8} style={estilos.enlace}>
          <Text style={estilos.accion}>{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', marginTop: espacios.xs },
  barra: { width: 4, height: 22, borderRadius: 2, backgroundColor: colores.acento, marginRight: espacios.s },
  textos: { flex: 1 },
  titulo: { ...tipografia.seccion, color: colores.tinta },
  subtitulo: { fontSize: 13, color: colores.gris, marginTop: 1 },
  enlace: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0' },
  accion: { fontSize: 13, fontWeight: '800', color: colores.acentoOscuro },
});
