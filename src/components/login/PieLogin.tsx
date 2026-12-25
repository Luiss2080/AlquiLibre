import { FontAwesome6 } from '@expo/vector-icons';
import { Linking, Pressable, Text, View } from 'react-native';

import { REDES } from '../../config/redes';
import { cabeceras } from '../../ui/imagenes';
import { useColores } from '../../ui/tema';
import { ImagenAncha, useDialogos } from '../ui';

/** Pie ilustrado del login con el lema y las redes sociales (íconos reales de cada red). */
export function PieLogin() {
  const colores = useColores();
  const dialogos = useDialogos();

  function abrirRed(red: (typeof REDES)[number]) {
    if (!red.url)
      return dialogos.avisar({
        titulo: red.etiqueta,
        mensaje: 'Muy pronto vas a encontrarnos aquí.',
        icono: 'megaphone-outline',
      });
    Linking.openURL(red.url);
  }

  return (
    <View className="mt-4">
      <ImagenAncha
        source={cabeceras.pieLogin}
        proporcion={cabeceras.proporcionPie}
        accessibilityIgnoresInvertColors
      />
      <View className="absolute left-0 right-0 bottom-0 top-[38%] items-center justify-center gap-2.5">
        <Text className="text-white text-15 font-extrabold tracking-[0.2px]">
          Cobra a tiempo, sin cuadernos
        </Text>
        <View className="flex-row gap-2.5">
          {REDES.map((r) => (
            <Pressable
              key={r.id}
              onPress={() => abrirRed(r)}
              accessibilityRole="link"
              accessibilityLabel={r.etiqueta}
              className="w-[38px] h-[38px] rounded-[19px] bg-white items-center justify-center"
            >
              <FontAwesome6 name={r.icono} size={16} color={colores.secundario} />
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
