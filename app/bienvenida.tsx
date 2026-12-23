import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aparece, BotonDegradado, FondoDegradado } from '../src/components/ui';
import { useReducirMovimiento } from '../src/components/ui/movimiento';
import { cambiarPreferencia } from '../src/lib/preferencias';
import { sesionActual } from '../src/lib/sesion';
import { bienvenida, proporcionBienvenida } from '../src/ui/imagenes';
import { useDiseno } from '../src/ui/responsive';
import { colores, espacios } from '../src/ui/tokens';

const PASOS = [
  { titulo: 'Tus propiedades e inquilinos, en orden', texto: 'Carga cuartos, departamentos o locales, asígnales un inquilino con su contrato y ve de un vistazo qué está libre.' },
  { titulo: 'Cobra y entrega recibos al instante', texto: 'Registra pagos completos o parciales y comparte el recibo en PDF por WhatsApp, con número correlativo.' },
  { titulo: 'Avisos y estadísticas sin internet', texto: 'Te recordamos los días de cobro y los contratos por vencer, y ves cuánto cobraste mes a mes.' },
];

/** Punto de paginación que se estira cuando es el activo. */
function Punto({ activo }: { activo: boolean }) {
  const reducir = useReducirMovimiento();
  const [ancho] = useState(() => new Animated.Value(activo ? 28 : 10));
  useEffect(() => {
    if (reducir) ancho.setValue(activo ? 28 : 10);
    else Animated.spring(ancho, { toValue: activo ? 28 : 10, useNativeDriver: false, speed: 18, bounciness: 8 }).start();
  }, [activo, ancho, reducir]);
  return <Animated.View style={[estilos.punto, { width: ancho, backgroundColor: activo ? colores.acento : 'rgba(255,255,255,0.45)' }]} />;
}

/** Bienvenida de 3 pasos la primera vez que se abre la app (se puede saltar). */
export default function Bienvenida() {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const { ancho, alto, tablet } = useDiseno();
  const [paso, setPaso] = useState(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  async function terminar() {
    await cambiarPreferencia('bienvenidaVista', true);
    router.replace(sesionActual() ? '/' : '/login');
  }

  function ir(n: number) {
    setPaso(n);
    scroll.current?.scrollTo({ x: n * ancho, animated: true });
  }

  function alDeslizar(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const n = Math.round(e.nativeEvent.contentOffset.x / ancho);
    if (n !== paso) setPaso(Math.max(0, Math.min(PASOS.length - 1, n)));
  }

  const anchoImagen = Math.min(ancho - espacios.xxl * 2, tablet ? 620 : 420);
  const altoImagen = Math.min(anchoImagen / proporcionBienvenida, alto * 0.42);
  const ultimo = paso === PASOS.length - 1;

  return (
    <View style={estilos.raiz}>
      <FondoDegradado colores={['#1E3A8A', '#2563EB', '#0EA5E9']} />
      <View style={[estilos.arriba, { paddingTop: top + espacios.m }]}>
        <Text style={estilos.marca}>AlquiLibre</Text>
        {!ultimo ? (
          <Pressable accessibilityRole="button" onPress={terminar} hitSlop={12} style={estilos.saltar}>
            <Text style={estilos.textoSaltar}>Saltar</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={alDeslizar}
        onScroll={Platform.OS === 'web' ? alDeslizar : undefined}
        scrollEventThrottle={64}
        style={{ flex: 1 }}
      >
        {PASOS.map((p, i) => (
          <View key={p.titulo} style={[estilos.pagina, { width: ancho }]} accessibilityElementsHidden={i !== paso}>
            <Aparece key={i === paso ? `activo-${i}` : `inactivo-${i}`}>
              <Image source={bienvenida[i]} style={{ width: anchoImagen, height: altoImagen }} resizeMode="contain" accessibilityIgnoresInvertColors />
            </Aparece>
            <Aparece indice={1} key={i === paso ? `t-${i}` : `ti-${i}`} style={estilos.textos}>
              <Text accessibilityRole="header" style={estilos.titulo}>
                {p.titulo}
              </Text>
              <Text style={estilos.texto}>{p.texto}</Text>
            </Aparece>
          </View>
        ))}
      </ScrollView>

      <View style={[estilos.abajo, { paddingBottom: bottom + espacios.xl }]}>
        <View style={estilos.puntos} accessibilityLabel={`Paso ${paso + 1} de ${PASOS.length}`}>
          {PASOS.map((p, i) => (
            <Pressable key={p.titulo} onPress={() => ir(i)} accessibilityRole="button" accessibilityLabel={`Ir al paso ${i + 1}`} hitSlop={8}>
              <Punto activo={i === paso} />
            </Pressable>
          ))}
        </View>
        <View style={estilos.botones}>
          {paso > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Paso anterior" onPress={() => ir(paso - 1)} style={estilos.atras}>
              <Ionicons name="chevron-back" size={24} color={colores.blanco} />
            </Pressable>
          ) : null}
          <BotonDegradado
            texto={ultimo ? 'Empezar' : 'Siguiente'}
            icono={ultimo ? 'checkmark-circle-outline' : 'arrow-forward'}
            variante="acento"
            onPress={() => (ultimo ? terminar() : ir(paso + 1))}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.profundo },
  arriba: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espacios.xl },
  marca: { color: colores.blanco, fontSize: 20, fontWeight: '900' },
  saltar: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)' },
  textoSaltar: { color: colores.blanco, fontWeight: '800', fontSize: 14 },
  pagina: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: espacios.xxl, gap: espacios.xl },
  textos: { alignItems: 'center', gap: espacios.m, maxWidth: 560 },
  titulo: { color: colores.blanco, fontSize: 26, fontWeight: '900', textAlign: 'center', letterSpacing: -0.5 },
  texto: { color: 'rgba(255,255,255,0.9)', fontSize: 15.5, lineHeight: 22, textAlign: 'center' },
  abajo: { paddingHorizontal: espacios.xl, gap: espacios.xl, width: '100%', maxWidth: 560, alignSelf: 'center' },
  puntos: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  punto: { height: 10, borderRadius: 5 },
  botones: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  atras: { width: 54, height: 54, borderRadius: 27, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
});
