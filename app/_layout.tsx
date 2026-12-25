import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { DialogosProvider } from '../src/components/ui';
import { cargarPreferencias } from '../src/lib/preferencias';
import { AplicarTema } from '../src/ui/AplicarTema';
import { useColores } from '../src/ui/tema';

export default function RootLayout() {
  const colores = useColores();
  useEffect(() => {
    cargarPreferencias().catch(() => undefined);
  }, []);
  return (
    <AplicarTema>
    <DialogosProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }}>
        <Stack.Screen name="(app)" />
        <Stack.Screen name="login" options={{ gestureEnabled: false }} />
        <Stack.Screen name="registro" />
        <Stack.Screen name="recuperar" />
        <Stack.Screen name="bienvenida" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
    </DialogosProvider>
    </AplicarTema>
  );
}
