import type { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Switch, Text, View } from 'react-native';

import { Aparece, EncabezadoApp, Hoja, IconoMarca, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { volver } from '../../src/lib/navegacion';
import { cambiarPreferencia, usePreferencias, type Preferencias } from '../../src/lib/preferencias';
import { olvidarPerfil } from '../../src/lib/perfil';
import { cerrarSesion, recordarCuenta } from '../../src/lib/sesion';
import { colores, espacios } from '../../src/ui/tokens';

type Clave = Exclude<keyof Preferencias, 'bienvenidaVista'>;

const INTERRUPTORES: { clave: Clave; icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string }[] = [
  { clave: 'ocultarMontos', icono: 'eye-off', titulo: 'Ocultar montos en el inicio', detalle: 'Muestra «Bs •••» hasta que toques el ojo. Útil si usas la app en público.' },
  { clave: 'reducirMovimiento', icono: 'pause-circle', titulo: 'Reducir animaciones', detalle: 'Quita las entradas, rebotes y contadores animados de toda la app.' },
];

export default function PreferenciasPantalla() {
  const router = useRouter();
  const dialogos = useDialogos();
  const p = usePreferencias();

  async function olvidar() {
    const ok = await dialogos.confirmar({
      titulo: '¿Olvidar este equipo?',
      mensaje: 'Se cierra tu sesión y la próxima vez te pedirá usuario y contraseña. Tus datos no se borran.',
      icono: 'phone-portrait-outline',
      textoAceptar: 'Olvidar y salir',
    });
    if (!ok) return;
    await recordarCuenta(null);
    olvidarPerfil();
    await cerrarSesion();
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Preferencias" subtitulo="Cómo se ve y se comporta la app" onAtras={() => volver(router)} />}>
      <Aparece>
        <TituloSeccion titulo="Pantalla" icono="color-palette" />
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
          {INTERRUPTORES.map((it, i) => (
            <View key={it.clave}>
              {i > 0 ? <View className="mb-4 h-px bg-linea" /> : null}
              <View className="flex-row items-center gap-3">
                <IconoMarca icono={it.icono} tamano={44} />
                <View className="flex-1">
                  <Text className="text-[15px] font-extrabold text-tinta">{it.titulo}</Text>
                  <Text className="mt-0.5 text-[13px] leading-[18px] text-gris">{it.detalle}</Text>
                </View>
                <Switch
                  value={p[it.clave]}
                  onValueChange={(v) => {
                    cambiarPreferencia(it.clave, v);
                    dialogos.toast({ mensaje: v ? `${it.titulo}: activado` : `${it.titulo}: desactivado`, tipo: 'info' });
                  }}
                  accessibilityLabel={it.titulo}
                  trackColor={{ true: colores.acento, false: colores.linea }}
                  thumbColor={colores.blanco}
                />
              </View>
            </View>
          ))}
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <TituloSeccion titulo="Avisos y seguridad" icono="shield-checkmark" />
      </Aparece>
      <Aparece indice={3}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="notifications" texto="Recordatorios del teléfono" detalle="Día de cobro y contratos a 30 y 7 días" onPress={() => router.push('/ajustes')} />
          <Separador />
          <OpcionHoja icono="key" texto="Cambiar contraseña" detalle="Pide la actual por seguridad" onPress={() => router.push('/cambiar-clave')} />
          <Separador />
          <OpcionHoja icono="phone-portrait" texto="Olvidar este equipo" detalle="Deja de recordar tu sesión aquí" onPress={olvidar} />
        </Hoja>
      </Aparece>
      <Text className="text-center text-nota text-gris">Estas preferencias son de este teléfono y se aplican a todas las cuentas que entren en él.</Text>
    </Pantalla>
  );
}
