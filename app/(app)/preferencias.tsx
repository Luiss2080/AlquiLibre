import type { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Switch, Text, View } from 'react-native';

import { Aparece, BotonContorno, BotonDegradado, Campo, Chips, EncabezadoApp, Hoja, IconoMarca, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos, type OpcionChip } from '../../src/components/ui';
import { volver } from '../../src/lib/navegacion';
import { cambiarPreferencia, usePreferencias, type EscalaTexto, type Tema } from '../../src/lib/preferencias';
import { olvidarPerfil } from '../../src/lib/perfil';
import { activarBloqueo, cambiarBiometria, configBloqueo, desactivarBloqueo, hayBiometria, validarPin } from '../../src/lib/bloqueo';
import { cerrarSesion, recordarCuenta, useSesion } from '../../src/lib/sesion';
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
  const sesion = useSesion();
  // Bloqueo con PIN (RN-09): estado guardado en el almacén seguro, por cuenta.
  const [conPin, setConPin] = useState(false);
  const [conBio, setConBio] = useState(false);
  const [bioDisponible, setBioDisponible] = useState(false);
  const [creandoPin, setCreandoPin] = useState(false);
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [errorPin, setErrorPin] = useState('');

  useEffect(() => {
    if (!sesion) return;
    configBloqueo(sesion.cuentaId).then((c) => {
      setConPin(c !== null);
      setConBio(c?.biometria === true);
    });
    hayBiometria().then(setBioDisponible);
  }, [sesion]);

  async function guardarPin() {
    const e = validarPin(pin, pin2);
    setErrorPin(e ?? '');
    if (e || !sesion) return;
    try {
      await activarBloqueo(sesion.cuentaId, pin, bioDisponible);
      setConPin(true);
      setConBio(bioDisponible);
      setCreandoPin(false);
      setPin('');
      setPin2('');
      dialogos.toast({ mensaje: 'Bloqueo activado: te pediremos el PIN al abrir la app' });
    } catch (err) {
      console.error(err);
      await dialogos.avisar({ titulo: 'No se pudo guardar el PIN', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  async function quitarPin() {
    if (!sesion) return;
    const ok = await dialogos.confirmar({
      titulo: '¿Quitar el bloqueo?',
      mensaje: 'La app ya no pedirá el PIN al abrirse en este teléfono.',
      icono: 'lock-open-outline',
      textoAceptar: 'Quitar bloqueo',
    });
    if (!ok) return;
    await desactivarBloqueo(sesion.cuentaId);
    setConPin(false);
    setConBio(false);
    dialogos.toast({ mensaje: 'Bloqueo desactivado', tipo: 'info' });
  }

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
        <TituloSeccion titulo="Bloqueo de la app" subtitulo="PIN al abrir y al volver después de 1 minuto" icono="lock-closed" />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
          <View className="flex-row items-center gap-3">
            <IconoMarca icono="keypad" tamano={44} />
            <View className="flex-1">
              <Text className="text-15 font-extrabold text-tinta">Pedir PIN</Text>
              <Text className="mt-0.5 text-13 leading-18 text-gris">Sirve con «Recordarme»: nadie entra aunque tenga tu teléfono desbloqueado.</Text>
            </View>
            <Switch
              value={conPin || creandoPin}
              onValueChange={(v) => (v ? setCreandoPin(true) : creandoPin ? setCreandoPin(false) : quitarPin())}
              accessibilityLabel="Pedir PIN"
              trackColor={{ true: colores.acento, false: colores.linea }}
              thumbColor={colores.blanco}
            />
          </View>
          {creandoPin ? (
            <View className="gap-3">
              <Campo etiqueta="PIN nuevo (4 a 6 números)" icono="keypad-outline" value={pin} onChangeText={(t) => setPin(t.replace(/\D/g, '').slice(0, 6))} secreto keyboardType="number-pad" placeholder="••••" />
              <Campo etiqueta="Repite el PIN" icono="shield-checkmark-outline" value={pin2} onChangeText={(t) => setPin2(t.replace(/\D/g, '').slice(0, 6))} secreto keyboardType="number-pad" placeholder="••••" error={errorPin} />
              <BotonDegradado texto="Activar bloqueo" icono="lock-closed-outline" onPress={guardarPin} />
              <BotonContorno texto="Cancelar" onPress={() => { setCreandoPin(false); setErrorPin(''); }} />
            </View>
          ) : null}
          {conPin ? (
            <>
              <View className="h-px bg-linea" />
              <View className="flex-row items-center gap-3">
                <IconoMarca icono="finger-print" tamano={44} variante="acento" />
                <View className="flex-1">
                  <Text className="text-15 font-extrabold text-tinta">Usar huella o rostro</Text>
                  <Text className="mt-0.5 text-13 leading-18 text-gris">
                    {bioDisponible ? 'Desbloquea sin escribir el PIN.' : 'Este equipo no tiene huella ni rostro registrados; usa el PIN.'}
                  </Text>
                </View>
                <Switch
                  value={conBio}
                  disabled={!bioDisponible}
                  onValueChange={async (v) => {
                    if (!sesion) return;
                    await cambiarBiometria(sesion.cuentaId, v);
                    setConBio(v);
                  }}
                  accessibilityLabel="Usar huella o rostro"
                  trackColor={{ true: colores.acento, false: colores.linea }}
                  thumbColor={colores.blanco}
                />
              </View>
            </>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={3}>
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
