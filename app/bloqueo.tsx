import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Image, ImageBackground, Pressable, Text, View } from 'react-native';

import { marcarDesbloqueado } from '../src/estado-bloqueo';
import { LARGO_PIN, autenticarConBiometria, biometriaDisponible, verificarPin } from '../src/lib/bloqueo';
import { NOMBRE, colores } from '../src/theme';

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'borrar'] as const;

export default function Bloqueo() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [hayBio, setHayBio] = useState(false);

  const entrar = useCallback(() => {
    marcarDesbloqueado(true);
    router.replace('/');
  }, [router]);

  const probarBiometria = useCallback(async () => {
    if (await autenticarConBiometria()) entrar();
  }, [entrar]);

  useEffect(() => {
    biometriaDisponible().then((ok) => {
      setHayBio(ok);
      if (ok) probarBiometria();
    });
  }, [probarBiometria]);

  async function pulsar(tecla: string) {
    if (tecla === 'borrar') return setPin((p) => p.slice(0, -1));
    if (tecla === 'bio') return probarBiometria();
    const nuevo = (pin + tecla).slice(0, LARGO_PIN);
    setPin(nuevo);
    setError('');
    if (nuevo.length === LARGO_PIN) {
      if (await verificarPin(nuevo)) return entrar();
      setError('PIN incorrecto. Inténtalo de nuevo');
      setPin('');
    }
  }

  return (
    <View className="flex-1 bg-surface">
      <ImageBackground source={require('../assets/images/login-hero.png')} resizeMode="cover" style={{ height: 300, paddingTop: 72, paddingHorizontal: 24 }}>
        <View className="flex-row items-center gap-3">
          <Image source={require('../assets/images/app-icon.png')} style={{ width: 64, height: 64, borderRadius: 16 }} accessibilityLabel="Logo de AlquiLibre" />
          <Text className="text-brand-800 text-3xl font-extrabold">{NOMBRE}</Text>
        </View>
        <Text className="text-ink mt-3 text-base" style={{ maxWidth: 220 }}>Tus alquileres, cobros y recibos en un solo lugar</Text>
      </ImageBackground>

      <View className="flex-1 bg-white -mt-6 rounded-t-card px-8 pt-8 items-center">
        <Text className="text-ink text-2xl font-bold">Ingresa tu PIN</Text>
        <View className="flex-row gap-4 mt-5 mb-2">
          {Array.from({ length: LARGO_PIN }, (_, i) => (
            <View key={i} className={`w-4 h-4 rounded-full ${i < pin.length ? 'bg-brand-600' : 'bg-slate-200'}`} />
          ))}
        </View>
        <Text className="text-red-600 h-5 text-sm" accessibilityLiveRegion="polite">{error}</Text>

        <View className="flex-row flex-wrap justify-center mt-4" style={{ width: 280 }}>
          {TECLAS.map((t) => {
            const oculta = t === 'bio' && !hayBio;
            return (
              <Pressable
                key={t}
                disabled={oculta}
                onPress={() => pulsar(t)}
                accessibilityRole="button"
                accessibilityLabel={t === 'bio' ? 'Usar huella o rostro' : t === 'borrar' ? 'Borrar' : t}
                className="w-20 h-16 m-1 rounded-2xl items-center justify-center active:bg-slate-100"
              >
                {t === 'bio' ? (
                  !oculta && <Ionicons name="finger-print" size={30} color={colores.secundario} />
                ) : t === 'borrar' ? (
                  <Ionicons name="backspace-outline" size={28} color={colores.textoSuave} />
                ) : (
                  <Text className="text-ink text-3xl font-semibold">{t}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
