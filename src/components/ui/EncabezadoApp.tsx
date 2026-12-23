import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cabeceras } from '../../ui/imagenes';
import { ANCHO_CONTENIDO, useDiseno } from '../../ui/responsive';
import { colores, degradados, espacios } from '../../ui/tokens';
import { ImagenFondo } from './ImagenFondo';

type BotonRedondoProps = {
  icono: keyof typeof Ionicons.glyphMap;
  etiqueta: string;
  onPress: () => void;
  /** Número para el globito rojo. */
  contador?: number;
};

/** Botón circular translúcido para la cabecera. */
export function BotonRedondo({ icono, etiqueta, onPress, contador }: BotonRedondoProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={contador ? `${etiqueta}, ${contador}` : etiqueta}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [estilos.redondo, pressed && { opacity: 0.75 }]}
    >
      <Ionicons name={icono} size={22} color={colores.blanco} />
      {contador ? (
        <View style={estilos.globo}>
          <Text style={estilos.textoGlobo}>{contador > 9 ? '9+' : contador}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

type Props = {
  titulo: string;
  subtitulo?: string;
  /** Imagen de la derecha; por defecto la cabecera de Inicio. */
  imagen?: ImageSourcePropType;
  /** Proporción de la imagen (ancho ÷ alto). */
  proporcion?: number;
  /** Elemento a la izquierda del título, por ejemplo el avatar. */
  izquierda?: ReactNode;
  /** Botones redondos a la derecha. */
  acciones?: ReactNode;
  onAtras?: () => void;
  /** Contenido extra debajo del título. */
  children?: ReactNode;
  /** Espacio que deja abajo para que la hoja se monte encima. */
  solape?: number;
  /** Texto pequeño sobre el título (por ejemplo, el saludo). */
  antetitulo?: string;
};

/** Cabecera de marca: ilustración a la derecha, degradado azul a la izquierda, título y botones. */
export function EncabezadoApp({
  titulo,
  subtitulo,
  imagen = cabeceras.inicio,
  proporcion = cabeceras.proporcionInicio,
  izquierda,
  acciones,
  onAtras,
  children,
  solape = 32,
  antetitulo,
}: Props) {
  const { top } = useSafeAreaInsets();
  const { tablet } = useDiseno();
  return (
    <View
      style={[
        estilos.cabecera,
        { paddingTop: top + espacios.m, paddingBottom: solape + espacios.xl },
      ]}
    >
      <ImagenFondo
        source={imagen}
        alinear="derecha"
        proporcion={proporcion}
        accessibilityIgnoresInvertColors
      />
      <LinearGradient
        colors={degradados.cabecera as unknown as [string, string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.35 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View style={tablet ? estilos.centrado : null}>
        <View style={estilos.fila}>
          {onAtras ? (
            <BotonRedondo icono="chevron-back" etiqueta="Volver" onPress={onAtras} />
          ) : null}
          {izquierda}
          <View style={estilos.textos}>
            {antetitulo ? (
              <Text style={estilos.antetitulo} numberOfLines={1}>
                {antetitulo}
              </Text>
            ) : null}
            <Text accessibilityRole="header" style={estilos.titulo} numberOfLines={1}>
              {titulo}
            </Text>
            {subtitulo ? (
              <Text style={estilos.subtitulo} numberOfLines={1}>
                {subtitulo}
              </Text>
            ) : null}
          </View>
          <View style={estilos.acciones}>{acciones}</View>
        </View>
        {children}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecera: {
    paddingHorizontal: espacios.xl,
    backgroundColor: colores.profundo,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  fila: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  centrado: { width: '100%', maxWidth: ANCHO_CONTENIDO, alignSelf: 'center' },
  textos: { flex: 1, marginHorizontal: espacios.m },
  antetitulo: { color: 'rgba(255,255,255,0.85)', fontSize: 13.5 },
  titulo: { color: colores.blanco, fontSize: 22, fontWeight: '800' },
  subtitulo: { color: 'rgba(255,255,255,0.88)', fontSize: 13.5, marginTop: 2 },
  acciones: { flexDirection: 'row', gap: espacios.s },
  redondo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(15,23,42,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  globo: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colores.peligro,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colores.blanco,
  },
  textoGlobo: { color: colores.blanco, fontSize: 10, fontWeight: '800' },
});
