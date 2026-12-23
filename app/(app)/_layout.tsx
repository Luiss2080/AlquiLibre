import { Redirect, Stack } from 'expo-router';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { obtenerCuenta, sesionDe } from '../../src/db/cuentas';
import { migrarBaseDeDatos } from '../../src/db';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { cargarPerfil } from '../../src/lib/perfil';
import { cargarPreferencias, preferenciasActuales } from '../../src/lib/preferencias';
import { abrirSesion, cuentaRecordada, useSesion } from '../../src/lib/sesion';
import { colores } from '../../src/ui/tokens';

/** Reprograma los avisos locales al entrar (con la base del titular ya abierta). */
function Avisos() {
  const db = useSQLiteContext();
  useEffect(() => {
    reprogramarAvisos(db);
  }, [db]);
  return null;
}

/**
 * Zona con sesión: abre la base de alquileres del titular de la cuenta.
 * Sin sesión (o al cerrarla) vuelve al inicio de sesión.
 */
export default function AppLayout() {
  const sesion = useSesion();
  const [revisando, setRevisando] = useState(sesion === null);

  useEffect(() => {
    if (sesion) cargarPerfil(sesion.cuentaId).catch(() => undefined);
  }, [sesion]);

  useEffect(() => {
    if (sesion) return;
    (async () => {
      await cargarPreferencias();
      const id = await cuentaRecordada();
      const cuenta = id ? await obtenerCuenta(id) : null;
      if (cuenta) abrirSesion(await sesionDe(cuenta));
    })()
      .catch(() => undefined)
      .finally(() => setRevisando(false));
    // Solo al montar: si después se cierra la sesión, se redirige al login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sesion) {
    if (revisando) {
      return (
        <View style={estilos.carga}>
          <ActivityIndicator color={colores.blanco} size="large" />
        </View>
      );
    }
    // La primera vez se muestra la bienvenida de 3 pasos antes del inicio de sesión.
    return <Redirect href={preferenciasActuales().bienvenidaVista ? '/login' : '/bienvenida'} />;
  }

  return (
    <SQLiteProvider key={sesion.base} databaseName={sesion.base} onInit={migrarBaseDeDatos}>
      <Avisos />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }} />
    </SQLiteProvider>
  );
}

const estilos = StyleSheet.create({
  carga: { flex: 1, backgroundColor: colores.profundo, alignItems: 'center', justifyContent: 'center' },
});
