import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hayBiometria, pedirBiometria, pinCorrecto, type ConfigBloqueo } from '../lib/bloqueo';
import { contadorIntentos, intentosRestantes, textoBloqueo } from '../lib/intentos';
import { cerrarSesion } from '../lib/sesion';
import { colores } from '../ui/tokens';
import { AvatarCuenta, BotonDegradado, FondoDegradado, useDialogos } from './ui';

const intentos = contadorIntentos('pin');
const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'borrar'] as const;

type Props = { nombre: string; config: ConfigBloqueo; onDesbloquear: () => void };

/** Pantalla de bloqueo: teclado de PIN, huella o rostro si se activó, y salida con contraseña. */
export function PantallaBloqueo({ nombre, config, onDesbloquear }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const dialogos = useDialogos();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [revisando, setRevisando] = useState(false);
  const [bio, setBio] = useState(false);

  async function probarBiometria() {
    if (await pedirBiometria().catch(() => false)) {
      await intentos.exito();
      onDesbloquear();
    }
  }

  useEffect(() => {
    if (!config.biometria) return;
    hayBiometria().then((hay) => {
      setBio(hay);
      if (hay) probarBiometria();
    });
    // Solo al mostrarse: pide la huella una vez; después queda el botón.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function entrar(valor = pin) {
    if (valor.length < 4 || revisando) return;
    const espera = await intentos.bloqueado();
    if (espera > 0) return setError(textoBloqueo(espera));
    setRevisando(true);
    const ok = await pinCorrecto(config, valor);
    setRevisando(false);
    if (ok) {
      await intentos.exito();
      onDesbloquear();
      return;
    }
    const e = await intentos.fallo();
    setPin('');
    const quedan = intentosRestantes(e);
    setError(e.fallos === 0 ? textoBloqueo(Math.round((e.hasta - Date.now()) / 1000)) : `PIN incorrecto. Te quedan ${quedan} ${quedan === 1 ? 'intento' : 'intentos'}.`);
  }

  function tocar(t: (typeof TECLAS)[number]) {
    setError('');
    if (t === 'borrar') return setPin((p) => p.slice(0, -1));
    if (t === 'bio') return probarBiometria();
    setPin((p) => (p.length < 6 ? p + t : p));
  }

  async function usarContrasena() {
    const ok = await dialogos.confirmar({
      titulo: '¿Entrar con tu contraseña?',
      mensaje: 'Se cierra la sesión en este teléfono y vuelves al inicio de sesión. Tus datos no se borran.',
      icono: 'key-outline',
      textoAceptar: 'Ir al inicio de sesión',
    });
    if (ok) await cerrarSesion();
  }

  return (
    <View className="absolute inset-0 z-50 items-center bg-profundo" style={{ paddingTop: top + 40, paddingBottom: bottom + 24 }} accessibilityViewIsModal>
      <FondoDegradado colores={['#1E3A8A', '#2563EB', '#0EA5E9']} />
      <View className="w-full max-w-[380px] flex-1 items-center px-6">
        <AvatarCuenta nombre={nombre} tamano={72} claro />
        <Text className="mt-4 text-22 font-black text-white" accessibilityRole="header">
          Hola, {nombre.split(' ')[0]}
        </Text>
        <Text className="mt-1 text-14 text-white/80">Ingresa tu PIN para continuar</Text>

        <View className="mt-7 flex-row gap-3.5" accessible accessibilityLabel={`${pin.length} números ingresados`}>
          {Array.from({ length: Math.max(4, pin.length) }, (_, i) => (
            <View key={i} className={`h-4 w-4 rounded-full border-2 border-white ${i < pin.length ? 'bg-white' : ''}`} />
          ))}
        </View>
        <Text className="mt-3 min-h-10 text-center text-13 font-bold text-[#FECACA]" accessibilityLiveRegion="polite">
          {error}
        </Text>

        <View className="mt-2 w-full flex-row flex-wrap justify-between gap-y-3.5">
          {TECLAS.map((t) => {
            if (t === 'bio' && !bio) return <View key={t} className="h-[72px] w-[30%]" />;
            const etiqueta = t === 'borrar' ? 'Borrar' : t === 'bio' ? 'Usar huella o rostro' : t;
            return (
              <Pressable
                key={t}
                onPress={() => tocar(t)}
                accessibilityRole="button"
                accessibilityLabel={etiqueta}
                className="h-[72px] w-[30%] items-center justify-center rounded-[36px] bg-white/15 active:bg-white/30"
              >
                {t === 'borrar' ? (
                  <Ionicons name="backspace-outline" size={26} color={colores.blanco} />
                ) : t === 'bio' ? (
                  <Ionicons name="finger-print" size={30} color={colores.blanco} />
                ) : (
                  <Text className="text-28 font-extrabold text-white">{t}</Text>
                )}
              </Pressable>
            );
          })}
        </View>

        <View className="mt-6 w-full">
          <BotonDegradado texto="Desbloquear" icono="lock-open-outline" variante="acento" onPress={() => entrar()} cargando={revisando} deshabilitado={pin.length < 4} />
        </View>
        <Pressable onPress={usarContrasena} accessibilityRole="link" hitSlop={8} className="mt-5 min-h-11 justify-center">
          <Text className="text-14 font-extrabold text-white underline">Entrar con mi contraseña</Text>
        </Pressable>
      </View>
    </View>
  );
}
