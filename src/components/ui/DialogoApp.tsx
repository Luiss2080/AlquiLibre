import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colores, espacios, radios } from '../../ui/tokens';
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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancelar ?? onAceptar}>
      <View style={estilos.velo}>
        <Hoja style={estilos.hoja} relleno={espacios.xxl}>
          <View style={estilos.centro} accessibilityViewIsModal>
            <IconoMarca icono={icono} tamano={60} variante={peligro ? 'peligro' : variante} />
            <Text accessibilityRole="header" style={estilos.titulo}>
              {titulo}
            </Text>
            {mensaje ? <Text style={estilos.mensaje}>{mensaje}</Text> : null}
          </View>
          <BotonDegradado texto={textoAceptar} onPress={onAceptar} style={estilos.aceptar} variante={peligro ? 'peligro' : 'marca'} />
          {textoCancelar && onCancelar ? (
            <Pressable accessibilityRole="button" onPress={onCancelar} style={estilos.cancelar}>
              <Text style={estilos.textoCancelar}>{textoCancelar}</Text>
            </Pressable>
          ) : null}
        </Hoja>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  velo: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: espacios.xxl },
  hoja: { borderRadius: radios.tarjeta, maxWidth: 440, width: '100%', alignSelf: 'center' },
  centro: { alignItems: 'center' },
  titulo: { marginTop: espacios.m, fontSize: 19, fontWeight: '800', color: colores.tinta, textAlign: 'center' },
  mensaje: { marginTop: espacios.s, fontSize: 15, color: colores.gris, textAlign: 'center', lineHeight: 21 },
  aceptar: { marginTop: espacios.xl },
  cancelar: { marginTop: espacios.m, alignItems: 'center', padding: espacios.s },
  textoCancelar: { color: colores.secundario, fontWeight: '800', fontSize: 15 },
});
