import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colores, espacios, radios } from '../../ui/tokens';
import { Pulsa } from './Pulsa';

export type CuentaDemo = {
  /** Texto corto del chip, por ejemplo «Dueña». */
  etiqueta: string;
  /** Rol o detalle debajo, por ejemplo «Con morosos». */
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
  usuario: string;
  clave: string;
};

type Props = {
  cuentas: CuentaDemo[];
  /** Rellena el formulario; el usuario luego pulsa «Iniciar sesión». */
  onElegir: (cuenta: CuentaDemo) => void;
  /** Usuario de la cuenta elegida, para marcarla. */
  elegida?: string;
};

/**
 * Fila de cuentas de prueba: al tocar una, se rellenan usuario y contraseña (no entra sola).
 * Solo se muestra en desarrollo (__DEV__): en la app publicada no aparece.
 */
export function CuentasDemo({ cuentas, onElegir, elegida }: Props) {
  if (!__DEV__) return null;
  return (
    <View style={estilos.caja}>
      <View style={estilos.cabeza}>
        <Ionicons name="flash" size={15} color={colores.aviso} />
        <Text style={estilos.titulo}>Acceso rápido de prueba</Text>
      </View>
      {/* Fila que pasa a la línea siguiente si no caben (en web, un ScrollView horizontal
          se desplazaba al tocar y cortaba el primer chip). */}
      <View style={estilos.fila}>
        {cuentas.map((c) => {
          const activa = c.usuario === elegida;
          return (
            <Pulsa
              key={c.usuario}
              accessibilityLabel={`Rellenar con la cuenta ${c.etiqueta}, ${c.detalle}`}
              accessibilityState={{ selected: activa }}
              onPress={() => onElegir(c)}
              style={[estilos.chip, activa && estilos.chipActivo]}
            >
              <View style={estilos.interior}>
                <View style={[estilos.icono, activa && estilos.iconoActivo]}>
                  <Ionicons name={c.icono} size={16} color={activa ? colores.blanco : colores.secundario} />
                </View>
                <View>
                  <Text style={[estilos.etiqueta, activa && estilos.textoActivo]}>{c.etiqueta}</Text>
                  <Text style={[estilos.detalle, activa && estilos.detalleActivo]} numberOfLines={1}>
                    {c.detalle}
                  </Text>
                </View>
              </View>
            </Pulsa>
          );
        })}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { gap: espacios.s },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  titulo: { fontSize: 12.5, fontWeight: '800', color: colores.gris, letterSpacing: 0.3 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.s },
  chip: {
    paddingVertical: 7,
    paddingLeft: 7,
    paddingRight: 14,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    borderColor: colores.linea,
    backgroundColor: colores.blanco,
  },
  interior: { flexDirection: 'row', alignItems: 'center', gap: espacios.s },
  chipActivo: { borderColor: colores.secundario, backgroundColor: '#EFF6FF' },
  icono: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.azulClaro },
  iconoActivo: { backgroundColor: colores.secundario },
  etiqueta: { fontSize: 13.5, fontWeight: '800', color: colores.tinta },
  textoActivo: { color: colores.secundario },
  detalle: { fontSize: 11.5, color: colores.gris, marginTop: 1 },
  detalleActivo: { color: colores.profundo },
});
