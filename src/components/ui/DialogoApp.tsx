import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { espacios } from '../../ui/tokens';
import { BotonDegradado } from './BotonDegradado';
import { Hoja } from './Hoja';
import { IconoMarca, type VarianteIcono } from './IconoMarca';

type Props = {
  visible: boolean;
  titulo: string;
  mensaje?: string;
  icono?: keyof typeof Ionicons.glyphMap;
  variante?: VarianteIcono;
  textoAceptar?: string;
  /** Acción destructiva: botón rojo. */
  peligro?: boolean;
  onAceptar: () => void;
  /** Si se indica, aparece un botón secundario «Cancelar». */
  textoCancelar?: string;
  onCancelar?: () => void;
};

/** Diálogo centrado con el estilo de la app, en lugar de Alert.alert. */
export function DialogoApp({
  visible,
  titulo,
  mensaje,
  icono = 'information-circle-outline',
  variante = 'marca',
  textoAceptar = 'Aceptar',
  peligro,
  onAceptar,
  textoCancelar,
  onCancelar,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancelar ?? onAceptar}
    >
      <View className="flex-1 bg-[rgba(15,23,42,0.55)] justify-center p-6">
        <Hoja className="rounded-tarjeta max-w-[440px] w-full self-center" relleno={espacios.xxl}>
          <View className="items-center" accessibilityViewIsModal>
            <IconoMarca icono={icono} tamano={60} variante={peligro ? 'peligro' : variante} />
            <Text
              accessibilityRole="header"
              className="mt-3 text-[19px] font-extrabold text-tinta text-center"
            >
              {titulo}
            </Text>
            {mensaje ? (
              <Text className="mt-2 text-[15px] text-gris text-center leading-[21px]">
                {mensaje}
              </Text>
            ) : null}
          </View>
          <BotonDegradado
            texto={textoAceptar}
            onPress={onAceptar}
            style={estilos.aceptar}
            variante={peligro ? 'peligro' : 'marca'}
          />
          {textoCancelar && onCancelar ? (
            <Pressable
              accessibilityRole="button"
              onPress={onCancelar}
              className="mt-3 items-center p-2"
            >
              <Text className="text-secundario font-extrabold text-[15px]">{textoCancelar}</Text>
            </Pressable>
          ) : null}
        </Hoja>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  aceptar: { marginTop: espacios.xl },
});
