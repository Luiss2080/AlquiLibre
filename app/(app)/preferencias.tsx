import type { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Switch, Text, View } from 'react-native';

import { Aparece, Chips, EncabezadoApp, Hoja, IconoMarca, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos, type OpcionChip } from '../../src/components/ui';
import { volver } from '../../src/lib/navegacion';
import { cambiarPreferencia, usePreferencias, type EscalaTexto, type Tema } from '../../src/lib/preferencias';
import { olvidarPerfil } from '../../src/lib/perfil';
import { cerrarSesion, recordarCuenta } from '../../src/lib/sesion';
import { espacios } from '../../src/ui/tokens';
import { useColores } from '../../src/ui/tema';

type Clave = 'ocultarMontos' | 'reducirMovimiento';

const OPCIONES_TEMA: OpcionChip<Tema>[] = [
  { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait-outline' },
  { valor: 'claro', texto: 'Claro', icono: 'sunny-outline' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'moon-outline' },
];
const NOMBRE_TEMA: Record<Tema, string> = { sistema: 'el del sistema', claro: 'claro', oscuro: 'oscuro' };

const OPCIONES_TEXTO: OpcionChip<string>[] = [
  { valor: '1', texto: 'Normal' },
  { valor: '1.15', texto: 'Grande' },
  { valor: '1.3', texto: 'Muy grande' },
];

const INTERRUPTORES: { clave: Clave; icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string }[] = [
  { clave: 'ocultarMontos', icono: 'eye-off', titulo: 'Ocultar montos en el inicio', detalle: 'Muestra «Bs •••» hasta que toques el ojo. Útil si usas la app en público.' },
  { clave: 'reducirMovimiento', icono: 'pause-circle', titulo: 'Reducir animaciones', detalle: 'Quita las entradas, rebotes y contadores animados de toda la app.' },
];

export default function PreferenciasPantalla() {
  const colores = useColores();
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
        <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
          <View className="gap-3">
            <View className="flex-row items-center gap-3">
              <IconoMarca icono={p.tema === 'oscuro' ? 'moon' : p.tema === 'claro' ? 'sunny' : 'contrast'} tamano={44} />
              <View className="flex-1">
                <Text className="text-15 font-extrabold text-tinta">Tema</Text>
                <Text className="mt-0.5 text-13 leading-18 text-gris">«Sistema» sigue el modo claro u oscuro del teléfono.</Text>
              </View>
            </View>
            <Chips<Tema>
              etiqueta="Tema"
              valor={p.tema}
              opciones={OPCIONES_TEMA}
              onCambiar={(t) => {
                cambiarPreferencia('tema', t);
                dialogos.toast({ mensaje: `Tema ${NOMBRE_TEMA[t]}`, tipo: 'info' });
              }}
            />
          </View>
          <View className="h-px bg-linea" />
          <View className="gap-3">
            <View className="flex-row items-center gap-3">
              <IconoMarca icono="text" tamano={44} />
              <View className="flex-1">
                <Text className="text-15 font-extrabold text-tinta">Tamaño de texto</Text>
                <Text className="mt-0.5 text-13 leading-18 text-gris">Se aplica a toda la app y se suma al ajuste del teléfono.</Text>
              </View>
            </View>
            <Chips<string>
              etiqueta="Tamaño de texto"
              valor={String(p.escalaTexto)}
              opciones={OPCIONES_TEXTO}
              onCambiar={(v) => cambiarPreferencia('escalaTexto', Number(v) as EscalaTexto)}
            />
            <View className="rounded-boton bg-fondo p-3">
              <Text className="text-15 font-bold text-tinta">Así se ve un texto</Text>
              <Text className="text-13 leading-18 text-gris">Depto 3B · Rosa pagó Bs 2.800 el 05/12/2026</Text>
            </View>
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <TituloSeccion titulo="Pantalla" icono="phone-portrait" />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
          {INTERRUPTORES.map((it, i) => (
            <View key={it.clave}>
              {i > 0 ? <View className="mb-4 h-px bg-linea" /> : null}
              <View className="flex-row items-center gap-3">
                <IconoMarca icono={it.icono} tamano={44} />
                <View className="flex-1">
                  <Text className="text-15 font-extrabold text-tinta">{it.titulo}</Text>
                  <Text className="mt-0.5 text-13 leading-18 text-gris">{it.detalle}</Text>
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
