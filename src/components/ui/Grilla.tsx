import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useDiseno } from '../../ui/responsive';
import { espacios } from '../../ui/tokens';

type Props = {
  children: ReactNode;
  /** Columnas máximas en tablet (en celular siempre 1). */
  columnas?: number;
  separacion?: number;
};

/** Reparte los hijos en 1 columna en celular y en 2 o 3 en tablet. */
export function Grilla({ children, columnas, separacion = espacios.l }: Props) {
  const d = useDiseno();
  const n = Math.max(1, Math.min(columnas ?? d.columnas, d.columnas));
  const hijos = Children.toArray(children).filter(Boolean);
  if (n === 1) return <View style={{ gap: separacion }}>{hijos}</View>;
  return (
    <View style={[estilos.fila, { gap: separacion }]}>
      {hijos.map((h, i) => (
        <View key={i} style={{ width: `${100 / n - 2}%`, flexGrow: 1 }}>
          {h}
        </View>
      ))}
    </View>
  );
}

/** Dos columnas en tablet para formularios; una en celular. */
export function FilaFormulario({ children }: { children: ReactNode }) {
  const { tablet } = useDiseno();
  if (!tablet) return <>{children}</>;
  return (
    <View style={[estilos.fila, { gap: espacios.l }]}>
      {Children.toArray(children).filter(Boolean).map((h, i) => (
        <View key={i} style={{ flex: 1, minWidth: 0 }}>
          {h}
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start' },
});
