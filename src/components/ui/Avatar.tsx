import { Image, StyleSheet, Text, View } from 'react-native';

import { usePerfil } from '../../lib/perfil';
import { useColores } from '../../ui/tema';

type Props = {
  nombre: string;
  tamano?: number;
  claro?: boolean;
  /** Foto (URI o data:) en lugar de la inicial. */
  foto?: string | null;
  /** Color de fondo cuando no hay foto. */
  color?: string | null;
};

/** Círculo con la foto o la inicial (sobre la cabecera va con borde translúcido). */
export function Avatar({ nombre, tamano = 44, claro, foto, color }: Props) {
  const colores = useColores();
  const inicial = nombre.trim().charAt(0).toUpperCase() || '?';
  const forma = { width: tamano, height: tamano, borderRadius: tamano / 2 };
  return (
    <View
      style={[
        estilos.circulo,
        forma,
        claro ? estilos.claro : [estilos.oscuro, { backgroundColor: colores.azulClaro }],
        color && !foto ? { backgroundColor: color } : null,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {foto ? (
        <Image
          source={{ uri: foto }}
          style={[forma, claro ? { width: tamano - 4, height: tamano - 4 } : null]}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <Text
          className="font-extrabold"
          style={{
            fontSize: tamano * 0.42,
            color: claro || color ? colores.blanco : colores.profundo,
          }}
        >
          {inicial}
        </Text>
      )}
    </View>
  );
}

/** Avatar de la cuenta con sesión abierta (usa su foto o su color si los eligió en Perfil). */
export function AvatarCuenta(props: Omit<Props, 'foto' | 'color'>) {
  const perfil = usePerfil();
  return <Avatar {...props} foto={perfil.foto} color={perfil.color} />;
}

const estilos = StyleSheet.create({
  circulo: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  claro: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  oscuro: { },
});
