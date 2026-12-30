import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colores, radios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { Pulsa } from './Pulsa';
import { MODO_DEMO } from '../../modoDemo';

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
 * Solo se muestra en modo demostración (MODO_DEMO): en la app publicada no aparece.
 */
export function CuentasDemo({ cuentas, onElegir, elegida }: Props) {
  const colores = useColores();
  if (!MODO_DEMO) return null;
  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-1.5">
        <Ionicons name="flash" size={15} color={colores.aviso} />
        <Text className="text-12.5 font-extrabold text-gris tracking-[0.3px]">
          Acceso rápido de prueba
        </Text>
      </View>
      {/* Fila que pasa a la línea siguiente si no caben (en web, un ScrollView horizontal
          se desplazaba al tocar y cortaba el primer chip). */}
      <View className="flex-row flex-wrap gap-2">
        {cuentas.map((c) => {
          const activa = c.usuario === elegida;
          return (
            <Pulsa
              key={c.usuario}
              accessibilityLabel={`Rellenar con la cuenta ${c.etiqueta}, ${c.detalle}`}
              accessibilityState={{ selected: activa }}
              onPress={() => onElegir(c)}
              style={[[estilos.chip, { borderColor: colores.linea, backgroundColor: colores.superficie }], activa && [estilos.chipActivo, { backgroundColor: colores.suave }]]}
            >
              <View className="flex-row items-center gap-2">
                <View
                  className={`w-[30px] h-[30px] rounded-[15px] items-center justify-center ${activa ? 'bg-secundario' : 'bg-azul-claro'}`}
                >
                  <Ionicons
                    name={c.icono}
                    size={16}
                    color={activa ? colores.blanco : colores.secundario}
                  />
                </View>
                <View>
                  <Text
                    className={`text-13.5 font-extrabold ${activa ? 'text-enlace' : 'text-tinta'}`}
                  >
                    {c.etiqueta}
                  </Text>
                  <Text
                    className={`text-11.5 mt-px ${activa ? 'text-marca-texto' : 'text-gris'}`}
                    numberOfLines={1}
                  >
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
  chip: {
    paddingVertical: 7,
    paddingLeft: 7,
    paddingRight: 14,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
  },
  chipActivo: { borderColor: colores.secundario,},
});
