import type { ReactElement, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type RefreshControlProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ANCHO_CONTENIDO, useDiseno } from '../../ui/responsive';
import { colores, espacios } from '../../ui/tokens';

type Props = {
  /** La cabecera (normalmente un EncabezadoApp). */
  encabezado: ReactNode;
  children: ReactNode;
  /** Cuánto sube el contenido sobre la cabecera; igual al `solape` del EncabezadoApp. */
  solape?: number;
  refreshControl?: ReactElement<RefreshControlProps>;
  /** Zona fija abajo (por ejemplo el botón Guardar). */
  pie?: ReactNode;
  /** La pantalla va dentro de las pestañas: deja lugar para la barra flotante. */
  conBarraInferior?: boolean;
};

/** Marco común: fondo claro, cabecera de marca y contenido que se monta encima con scroll. */
export function Pantalla({ encabezado, children, solape = 32, refreshControl, pie, conBarraInferior }: Props) {
  const { bottom } = useSafeAreaInsets();
  const { tablet } = useDiseno();
  // En tablet el contenido va centrado con ancho máximo; en celular ocupa todo.
  const centrado = tablet ? estilos.centrado : null;
  const abajo = conBarraInferior ? 110 + bottom : espacios.xxl + (pie ? 0 : bottom);
  return (
    <KeyboardAvoidingView style={estilos.raiz} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {encabezado}
      {/* El margen va en una vista envolvente: en web, el ScrollView aplicaba su marginTop
          también al contenido, que quedaba recortado arriba. */}
      <View style={[estilos.scroll, { marginTop: -solape }]}>
        <ScrollView
          style={estilos.scroll}
          contentContainerStyle={[estilos.contenido, centrado, { paddingBottom: abajo }]}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
      {pie ? (
        <View style={[estilos.pie, { paddingBottom: bottom + espacios.m }]}>
          <View style={centrado}>{pie}</View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  // zIndex: en web, las capas absolutas de la cabecera se pintaban encima del contenido que la solapa.
  scroll: { flex: 1, zIndex: 1 },
  contenido: { paddingHorizontal: espacios.l, gap: espacios.l },
  centrado: { width: '100%', maxWidth: ANCHO_CONTENIDO, alignSelf: 'center' },
  pie: {
    paddingHorizontal: espacios.xl,
    paddingTop: espacios.m,
    backgroundColor: colores.blanco,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
});
