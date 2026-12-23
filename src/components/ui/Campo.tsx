import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { radios } from '../../ui/tokens';
import { usePreferencias } from '../../lib/preferencias';
import { useColores } from '../../ui/tema';

// En el navegador el campo ya marca el foco con su borde: se quita el contorno negro por defecto.
const SIN_CONTORNO_WEB = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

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
  const colores = useColores();
  const escala = usePreferencias().escalaTexto;
  const [visible, setVisible] = useState(false);
  const [enfocado, setEnfocado] = useState(false);
  const borde = error ? colores.peligro : enfocado ? colores.secundario : colores.linea;

  return (
    <View className="gap-1.5">
      <Text className="text-13 font-bold text-tinta ml-1">{etiqueta}</Text>
      <View style={[[estilos.caja, { backgroundColor: colores.fondo }], resto.multiline && estilos.cajaVarias, { borderColor: borde }]}>
        <View
          className="w-10 h-10 rounded-[20px] bg-azul-claro items-center justify-center"
          style={error ? { backgroundColor: colores.peligroSuave } : null}
        >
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
          style={[[estilos.entrada, { color: colores.tinta, fontSize: 15 * escala }], resto.multiline && estilos.entradaVarias, SIN_CONTORNO_WEB, style]}
        />
        {secreto ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onPress={() => setVisible((v) => !v)}
            hitSlop={10}
            className="p-1"
          >
            <Ionicons
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colores.gris}
            />
          </Pressable>
        ) : null}
        {derecha}
      </View>
      {error ? (
        <View className="flex-row items-center gap-1 ml-3">
          <Ionicons name="alert-circle" size={14} color={colores.peligro} />
          <Text
            className="text-peligro text-12.5 font-semibold"
            accessibilityLiveRegion="polite"
          >
            {error}
          </Text>
        </View>
      ) : ayuda ? (
        <Text className="text-gris text-12 ml-3">{ayuda}</Text>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    paddingLeft: 6,
    paddingRight: 14,
    height: 54,
  },
  // Texto largo: la caja crece y deja de ser una píldora.
  cajaVarias: {
    height: undefined,
    minHeight: 120,
    alignItems: 'flex-start',
    borderRadius: radios.boton,
    paddingVertical: 8,
  },
  entrada: {
    flex: 1,
    fontSize: 15,
    marginLeft: 10,
    paddingVertical: 0,
    minWidth: 0,
    height: '100%',
  },
  entradaVarias: { height: undefined, minHeight: 100, paddingTop: 10, textAlignVertical: 'top' },
});
