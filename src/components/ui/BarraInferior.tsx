import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { degradados } from '../../ui/tokens';
import { useColores } from '../../ui/tema';

export type Pestana = {
  icono: keyof typeof Ionicons.glyphMap;
  iconoActivo: keyof typeof Ionicons.glyphMap;
  titulo: string;
};

type Props = BottomTabBarProps & {
  pestanas: Record<string, Pestana>;
  /** Ruta del botón central elevado (por ejemplo «cobrar»). */
  central?: string;
  onCentral?: () => void;
};

/** Barra inferior flotante oscura con botón central redondo, como la de CrucePass. */
export function BarraInferior({ state, navigateToTab, pestanas, central, onCentral }: Props) {
  const colores = useColores();
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      className="absolute left-0 right-0 bottom-0 px-3 items-center"
      style={{ paddingBottom: Math.max(bottom, 10) }}
      pointerEvents="box-none"
    >
      <LinearGradient
        colors={['#1E3A8A', '#172554']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={estilos.barra}
      >
        {state.routes.map((ruta, i) => {
          const p = pestanas[ruta.name];
          if (!p) return null;
          const activa = state.index === i;
          if (ruta.name === central) {
            return (
              <Pressable
                key={ruta.key}
                onPress={onCentral}
                accessibilityRole="button"
                accessibilityLabel={p.titulo}
                className="flex-1 items-center justify-end gap-0.5"
              >
                <View className="w-[68px] h-[68px] rounded-[34px] bg-superficie items-center justify-center -mt-[34px]">
                  <LinearGradient
                    colors={degradados.acento as unknown as [string, string]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={estilos.central}
                  >
                    <Ionicons name={p.icono} size={30} color={colores.blanco} />
                  </LinearGradient>
                </View>
                <Text className="text-white text-11.5 font-bold" style={{ marginTop: 2 }}>
                  {p.titulo}
                </Text>
              </Pressable>
            );
          }
          return (
            <Pressable
              key={ruta.key}
              onPress={() => {
                if (!activa) navigateToTab(ruta.key);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: activa }}
              accessibilityLabel={p.titulo}
              className="flex-1 items-center justify-end gap-0.5"
            >
              <Ionicons
                name={activa ? p.iconoActivo : p.icono}
                size={24}
                color={activa ? '#34D399' : colores.blanco}
              />
              <Text
                className={`text-11.5 font-bold ${activa ? 'text-[#34D399]' : 'text-white'}`}
                numberOfLines={1}
              >
                {p.titulo}
              </Text>
            </Pressable>
          );
        })}
      </LinearGradient>
    </View>
  );
}

const estilos = StyleSheet.create({
  // Centrada y con ancho máximo: en tablet no se estira de lado a lado.
  barra: {
    width: '100%',
    maxWidth: 640,
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 70,
    borderRadius: 30,
    paddingBottom: 10,
    shadowColor: '#0F172A',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  central: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
