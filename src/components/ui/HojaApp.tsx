import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores, espacios, radios } from '../../ui/tokens';
import { IconoMarca, type VarianteIcono } from './IconoMarca';
import { Pulsa } from './Pulsa';

export type OpcionHojaDatos = {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  detalle?: string;
  onPress?: () => void;
  /** Acción destructiva (se pinta en rojo). */
  peligro?: boolean;
  /** Imagen de catálogo en lugar del ícono (por ejemplo, el tipo de propiedad). */
  imagen?: ImageSourcePropType;
  variante?: VarianteIcono;
  /** Elemento a la derecha en lugar de la flecha (por ejemplo, un chip o un monto). */
  derecha?: ReactNode;
  /** Marcada (para listas de selección). */
  marcada?: boolean;
};

/** Fila de opción con ícono de marca, texto, detalle y flecha. */
export function OpcionHoja({ icono, texto, detalle, onPress, peligro, imagen, variante, derecha, marcada }: OpcionHojaDatos) {
  const cuerpo = (
    <>
      {peligro ? (
        <View style={estilos.iconoPeligro}>
          <Ionicons name={icono} size={22} color={colores.peligro} />
        </View>
      ) : imagen ? (
        <View style={estilos.cajaImagen}>
          <Image source={imagen} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>
      ) : (
        <IconoMarca icono={icono} tamano={44} variante={variante} />
      )}
      <View style={estilos.textos}>
        <Text style={[estilos.texto, peligro && { color: colores.peligro }]} numberOfLines={1}>
          {texto}
        </Text>
        {detalle ? (
          <Text style={estilos.detalle} numberOfLines={2}>
            {detalle}
          </Text>
        ) : null}
      </View>
      {derecha ?? (marcada !== undefined ? (
        <Ionicons name={marcada ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={marcada ? colores.acento : colores.linea} />
      ) : onPress ? (
        <Ionicons name="chevron-forward" size={20} color={colores.gris} />
      ) : null)}
    </>
  );
  if (!onPress) return <View style={estilos.opcion}>{cuerpo}</View>;
  return (
    <Pulsa
      onPress={onPress}
      accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto}
      accessibilityState={marcada !== undefined ? { selected: marcada } : undefined}
      style={estilos.opcion}
    >
      {cuerpo}
    </Pulsa>
  );
}

/** Separador fino entre opciones dentro de una hoja. */
export function Separador() {
  return <View style={estilos.separador} />;
}

type Props = {
  visible: boolean;
  titulo: string;
  opciones: OpcionHojaDatos[];
  onCerrar: () => void;
};

/** Hoja inferior con opciones. Tocar fuera o «Cancelar» la cierra. */
export function HojaApp({ visible, titulo, opciones, onCerrar }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar}>
      <View style={estilos.contenedor}>
        <Pressable style={estilos.velo} onPress={onCerrar} accessibilityLabel="Cerrar" accessibilityRole="button" />
        <View style={[estilos.hoja, { paddingBottom: bottom + espacios.l }]}>
          <View style={estilos.asa} />
          <Text accessibilityRole="header" style={estilos.titulo}>
            {titulo}
          </Text>
          <ScrollView style={{ maxHeight: 460 }}>
            {opciones.map((o, i) => (
              <OpcionHoja
                key={o.texto + i}
                {...o}
                onPress={() => {
                  onCerrar();
                  o.onPress?.();
                }}
              />
            ))}
          </ScrollView>
          <Pressable accessibilityRole="button" onPress={onCerrar} style={estilos.cancelar}>
            <Text style={estilos.textoCancelar}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: 'flex-end' },
  velo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.45)' },
  hoja: {
    backgroundColor: colores.blanco,
    borderTopLeftRadius: radios.tarjeta,
    borderTopRightRadius: radios.tarjeta,
    paddingHorizontal: espacios.xl,
    paddingTop: espacios.m,
  },
  asa: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colores.linea },
  titulo: { fontSize: 18, fontWeight: '800', color: colores.tinta, marginVertical: espacios.l },
  opcion: { flexDirection: 'row', alignItems: 'center', minHeight: 60, paddingVertical: espacios.s },
  iconoPeligro: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center' },
  cajaImagen: { width: 52, height: 52, borderRadius: radios.icono, backgroundColor: colores.celesteClaro, alignItems: 'center', justifyContent: 'center' },
  imagen: { width: 46, height: 46 },
  textos: { flex: 1, marginLeft: espacios.m, marginRight: espacios.s },
  texto: { fontSize: 15.5, fontWeight: '800', color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris, marginTop: 2 },
  separador: { height: 1, backgroundColor: colores.linea, marginLeft: 56 },
  cancelar: { marginTop: espacios.m, alignItems: 'center', paddingVertical: 14 },
  textoCancelar: { fontSize: 15, fontWeight: '800', color: colores.secundario },
});
