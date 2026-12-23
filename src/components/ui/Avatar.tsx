import { StyleSheet, Text, View } from 'react-native';

import { colores } from '../../ui/tokens';

type Props = { nombre: string; tamano?: number; claro?: boolean };

/** Círculo con la inicial (sobre la cabecera va translúcido). */
export function Avatar({ nombre, tamano = 44, claro }: Props) {
  const inicial = nombre.trim().charAt(0).toUpperCase() || '?';
  return (
    <View
      style={[
        estilos.circulo,
        { width: tamano, height: tamano, borderRadius: tamano / 2 },
        claro ? estilos.claro : estilos.oscuro,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={[estilos.texto, { fontSize: tamano * 0.42, color: claro ? colores.blanco : colores.profundo }]}>{inicial}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  circulo: { alignItems: 'center', justifyContent: 'center' },
  claro: { backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)' },
  oscuro: { backgroundColor: colores.azulClaro },
  texto: { fontWeight: '800' },
});
