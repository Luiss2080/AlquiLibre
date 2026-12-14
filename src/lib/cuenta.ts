import * as SecureStore from 'expo-secure-store';

const CLAVE_CUENTA = 'alquilibre_cuenta';
const CLAVE_RECORDAR = 'alquilibre_recordar';

export type ErroresCuenta = { usuario?: string; clave?: string };

/** Usuario de 3 a 30 caracteres (letras, números, punto, guion o @) y contraseña de 6 o más. */
export function validarCredenciales(usuario: string, clave: string): ErroresCuenta {
  const errores: ErroresCuenta = {};
  if (!usuario.trim()) errores.usuario = 'Completa este campo';
  else if (!/^[\p{L}\d._@-]{3,30}$/u.test(usuario.trim())) errores.usuario = 'Usa 3 a 30 letras, números, punto o guion';
  if (!clave) errores.clave = 'Completa este campo';
  else if (clave.length < 6) errores.clave = 'Mínimo 6 caracteres';
  return errores;
}

// Almacén seguro del teléfono; en el navegador (vista previa) se usa memoria.
const memoria = new Map<string, string>();
async function leer(k: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(k);
  } catch {
    return memoria.get(k) ?? null;
  }
}
async function guardar(k: string, v: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(k, v);
  } catch {
    memoria.set(k, v);
  }
}
async function borrar(k: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(k);
  } catch {
    memoria.delete(k);
  }
}

export async function hayCuenta(): Promise<boolean> {
  return (await leer(CLAVE_CUENTA)) !== null;
}

/** Cuenta local del dispositivo: no sale del teléfono ni hay servidor. */
export async function crearCuenta(usuario: string, clave: string): Promise<void> {
  await guardar(CLAVE_CUENTA, JSON.stringify({ usuario: usuario.trim(), clave }));
}

export async function verificarCuenta(usuario: string, clave: string): Promise<boolean> {
  const crudo = await leer(CLAVE_CUENTA);
  if (!crudo) return false;
  const c = JSON.parse(crudo) as { usuario: string; clave: string };
  return c.usuario.toLowerCase() === usuario.trim().toLowerCase() && c.clave === clave;
}

export async function nombreDeUsuario(): Promise<string | null> {
  const crudo = await leer(CLAVE_CUENTA);
  return crudo ? (JSON.parse(crudo) as { usuario: string }).usuario : null;
}

export async function recordarSesion(recordar: boolean, usuario: string): Promise<void> {
  if (recordar) await guardar(CLAVE_RECORDAR, usuario);
  else await borrar(CLAVE_RECORDAR);
}

export async function sesionRecordada(): Promise<string | null> {
  return leer(CLAVE_RECORDAR);
}

/** «Recuperar acceso»: sin servidor, la única forma es borrar la cuenta y crear otra (los datos de alquileres se conservan). */
export async function restablecerCuenta(): Promise<void> {
  await borrar(CLAVE_CUENTA);
  await borrar(CLAVE_RECORDAR);
}
