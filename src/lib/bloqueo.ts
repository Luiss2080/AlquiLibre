import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const CLAVE_PIN = 'alquilibre_pin';
export const LARGO_PIN = 4;

export function pinValido(pin: string): boolean {
  return new RegExp(`^\\d{${LARGO_PIN}}$`).test(pin);
}

export async function hayPin(): Promise<boolean> {
  try {
    return (await SecureStore.getItemAsync(CLAVE_PIN)) !== null;
  } catch {
    return false; // sin almacén seguro (p. ej. navegador): sin bloqueo
  }
}

export async function guardarPin(pin: string): Promise<void> {
  if (!pinValido(pin)) throw new Error('El PIN debe tener 4 dígitos');
  await SecureStore.setItemAsync(CLAVE_PIN, pin);
}

export async function quitarPin(): Promise<void> {
  await SecureStore.deleteItemAsync(CLAVE_PIN);
}

export async function verificarPin(pin: string): Promise<boolean> {
  return (await SecureStore.getItemAsync(CLAVE_PIN)) === pin;
}

export async function biometriaDisponible(): Promise<boolean> {
  return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
}

export async function autenticarConBiometria(): Promise<boolean> {
  const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Desbloquear AlquiLibre' });
  return r.success;
}
