import '../global.css';

import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { DB_NAME, migrarBaseDeDatos } from '../src/db';
import { colores } from '../src/theme';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName={DB_NAME} onInit={migrarBaseDeDatos}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, headerStyle: { backgroundColor: colores.profundo }, headerTintColor: colores.blanco }}>
        <Stack.Screen name="bloqueo" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="propiedad-form" options={{ headerShown: true }} />
        <Stack.Screen name="inquilino-form" options={{ headerShown: true }} />
        <Stack.Screen name="propiedad/[id]" options={{ headerShown: true }} />
        <Stack.Screen name="registrar-pago" options={{ headerShown: true }} />
        <Stack.Screen name="recibo/[id]" options={{ headerShown: true }} />
        <Stack.Screen name="resumen-mensual" options={{ headerShown: true }} />
        <Stack.Screen name="morosos" options={{ headerShown: true }} />
      </Stack>
    </SQLiteProvider>
  );
}
