import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colores, radios } from '../../ui/tokens';

type Props = TextInputProps & {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  error?: string | false;
  /** Muestra el ojo para ver u ocultar el texto (contraseñas). */
  secreto?: boolean;
  /** Ayuda gris debajo del campo cuando no hay error. */
  ayuda?: string;
  /** Elemento a la derecha dentro de la píldora (por ejemplo un botón «Hoy»). */
  derecha?: ReactNode;
};

/** Campo en píldora con ícono en círculo, etiqueta y mensaje de error junto al campo. */
export function Campo({ etiqueta, icono, error, secreto, ayuda, derecha, style, ...resto }: Props) {
  const [visible, setVisible] = useState(false);
  const [enfocado, setEnfocado] = useState(false);
  const borde = error ? colores.peligro : enfocado ? colores.secundario : colores.linea;

  return (
    <View style={estilos.bloque}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <View style={[estilos.caja, resto.multiline && estilos.cajaVarias, { borderColor: borde }]}>
        <View style={[estilos.circulo, error ? { backgroundColor: '#FEE2E2' } : null]}>
          <Ionicons name={icono} size={18} color={error ? colores.peligro : colores.secundario} />
        </View>
        <TextInput
          accessibilityLabel={etiqueta}
          placeholderTextColor="#94A3B8"
          secureTextEntry={secreto && !visible}
          autoCapitalize={secreto ? 'none' : resto.autoCapitalize}
          {...resto}
          onFocus={(e) => {
            setEnfocado(true);
            resto.onFocus?.(e);
          }}
          onBlur={(e) => {
            setEnfocado(false);
            resto.onBlur?.(e);
          }}
          style={[estilos.entrada, resto.multiline && estilos.entradaVarias, style]}
        />
        {secreto ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onPress={() => setVisible((v) => !v)}
            hitSlop={10}
            style={estilos.ojo}
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={colores.gris} />
          </Pressable>
        ) : null}
        {derecha}
      </View>
      {error ? (
        <View style={estilos.filaError}>
          <Ionicons name="alert-circle" size={14} color={colores.peligro} />
          <Text style={estilos.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        </View>
      ) : ayuda ? (
        <Text style={estilos.ayuda}>{ayuda}</Text>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { gap: 6 },
  etiqueta: { fontSize: 13, fontWeight: '700', color: colores.tinta, marginLeft: 4 },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colores.fondo,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    paddingLeft: 6,
    paddingRight: 14,
    height: 54,
  },
  // Texto largo: la caja crece y deja de ser una píldora.
  cajaVarias: { height: undefined, minHeight: 120, alignItems: 'flex-start', borderRadius: radios.boton, paddingVertical: 8 },
  circulo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colores.azulClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entrada: { flex: 1, fontSize: 15, color: colores.tinta, marginLeft: 10, paddingVertical: 0, minWidth: 0, height: '100%' },
  entradaVarias: { height: undefined, minHeight: 100, paddingTop: 10, textAlignVertical: 'top' },
  ojo: { padding: 4 },
  filaError: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 12 },
  error: { color: colores.peligro, fontSize: 12.5, fontWeight: '600' },
  ayuda: { color: colores.gris, fontSize: 12, marginLeft: 12 },
});
