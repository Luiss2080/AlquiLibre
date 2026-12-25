import { Redirect, Stack } from 'expo-router';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';

import { PantallaBloqueo } from '../../src/components/PantallaBloqueo';
import { obtenerCuenta, sesionDe } from '../../src/db/cuentas';
import { configBloqueo, debeBloquear, type ConfigBloqueo } from '../../src/lib/bloqueo';
import { migrarBaseDeDatos } from '../../src/db';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { cargarPerfil } from '../../src/lib/perfil';
import { cargarPreferencias, preferenciasActuales } from '../../src/lib/preferencias';
import { abrirSesion, cuentaRecordada, useSesion } from '../../src/lib/sesion';
import { useColores } from '../../src/ui/tema';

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
  const colores = useColores();
  const sesion = useSesion();
  const [revisando, setRevisando] = useState(sesion === null);
  // Bloqueo con PIN: se pide al restaurar una sesión recordada y al volver de segundo plano.
  const [bloqueo, setBloqueo] = useState<ConfigBloqueo | null>(null);
  const salioEn = useRef<number | null>(null);

  useEffect(() => {
    if (!sesion) return;
    const sub = AppState.addEventListener('change', async (estado) => {
      if (estado !== 'active') {
        salioEn.current ??= Date.now();
        return;
      }
      const config = await configBloqueo(sesion.cuentaId);
      if (debeBloquear(config !== null, salioEn.current, Date.now())) setBloqueo(config);
      salioEn.current = null;
    });
    return () => sub.remove();
  }, [sesion]);

  useEffect(() => {
    if (sesion) cargarPerfil(sesion.cuentaId).catch(() => undefined);
  }, [sesion]);

  useEffect(() => {
    if (sesion) return;
    (async () => {
      await cargarPreferencias();
      const id = await cuentaRecordada();
      const cuenta = id ? await obtenerCuenta(id) : null;
      if (!cuenta) return;
      setBloqueo(await configBloqueo(cuenta.id));
      abrirSesion(await sesionDe(cuenta));
    })()
      .catch(() => undefined)
      .finally(() => setRevisando(false));
    // Solo al montar: si después se cierra la sesión, se redirige al login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sesion) {
    if (revisando) {
      return (
        <View className="flex-1 bg-profundo items-center justify-center">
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
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }}
      />
      {bloqueo ? (
        <PantallaBloqueo nombre={sesion.nombre} config={bloqueo} onDesbloquear={() => setBloqueo(null)} />
      ) : null}
    </SQLiteProvider>
  );
}
