import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

import { borrar, guardar, leer } from './almacen';
import { aHex, derivarHash } from './cuenta';

/**
 * Bloqueo local opcional (RN-09, PLANNING F5-T4): con «Recordarme», la app pide un PIN
 * (o la huella o el rostro) al abrirse y al volver después de un rato en segundo plano.
 * El PIN se guarda con hash y sal en el almacén seguro del teléfono, nunca en SQLite.
 */
export interface ConfigBloqueo {
  sal: string;
  hash: string;
  /** Permite desbloquear con huella o rostro (si el teléfono lo tiene). */
  biometria: boolean;
}

/** Segundos en segundo plano tras los que se vuelve a pedir el PIN. */
export const GRACIA_SEGUNDOS = 60;

export function validarPin(pin: string, repetido?: string): string | null {
  if (!/^\d{4,6}$/.test(pin)) return 'El PIN tiene de 4 a 6 números';
  if (/^(\d)\1+$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin)) return 'Elige un PIN menos obvio';
  if (repetido !== undefined && repetido !== pin) return 'Los PIN no coinciden';
  return null;
}

/** ¿Hay que mostrar la pantalla de bloqueo al volver a la app? */
export function debeBloquear(activo: boolean, salioEn: number | null, ahora: number, gracia = GRACIA_SEGUNDOS): boolean {
  return activo && salioEn !== null && ahora - salioEn >= gracia * 1000;
}

export function leerConfig(crudo: string | null): ConfigBloqueo | null {
  try {
    const c = JSON.parse(crudo ?? '') as Partial<ConfigBloqueo>;
    return typeof c.sal === 'string' && typeof c.hash === 'string' ? { sal: c.sal, hash: c.hash, biometria: c.biometria === true } : null;
  } catch {
    return null;
  }
}

const clave = (cuentaId: number) => `alquilibre_bloqueo_${cuentaId}`;
const sha256 = (t: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, t);

export async function configBloqueo(cuentaId: number): Promise<ConfigBloqueo | null> {
  return leerConfig(await leer(clave(cuentaId)).catch(() => null));
}

export async function activarBloqueo(cuentaId: number, pin: string, biometria: boolean): Promise<void> {
  const sal = aHex(Crypto.getRandomBytes(16));
  const c: ConfigBloqueo = { sal, hash: await derivarHash(sal, pin, sha256), biometria };
  await guardar(clave(cuentaId), JSON.stringify(c));
}

export async function cambiarBiometria(cuentaId: number, biometria: boolean): Promise<void> {
  const c = await configBloqueo(cuentaId);
  if (c) await guardar(clave(cuentaId), JSON.stringify({ ...c, biometria }));
}

export async function desactivarBloqueo(cuentaId: number): Promise<void> {
  await borrar(clave(cuentaId));
}

export async function pinCorrecto(c: ConfigBloqueo, pin: string): Promise<boolean> {
  return (await derivarHash(c.sal, pin, sha256)) === c.hash;
}

/** El teléfono tiene huella o rostro registrados (en la web, nunca). */
export async function hayBiometria(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
  } catch {
    return false;
  }
}

export async function pedirBiometria(): Promise<boolean> {
  const r = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Desbloquea AlquiLibre',
    cancelLabel: 'Usar PIN',
    disableDeviceFallback: true,
  });
  return r.success;
}
