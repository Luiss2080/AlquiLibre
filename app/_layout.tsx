import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { DialogosProvider } from '../src/components/ui';
import { colores } from '../src/ui/tokens';

export default function RootLayout() {
  return (
    <DialogosProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }}>
        <Stack.Screen name="(app)" />
        <Stack.Screen name="login" options={{ gestureEnabled: false }} />
        <Stack.Screen name="registro" />
        <Stack.Screen name="recuperar" />
      </Stack>
    </DialogosProvider>
  );
}
