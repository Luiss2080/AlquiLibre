import { guardar, leer } from './almacen';

/** Fallos seguidos permitidos antes de bloquear. */
export const MAX_INTENTOS = 5;
/** Primer bloqueo: 30 s; cada bloqueo siguiente dura el doble, hasta 5 min. */
export const BLOQUEO_BASE_MS = 30_000;
export const BLOQUEO_MAX_MS = 5 * 60_000;

export interface EstadoIntentos {
  fallos: number;
  bloqueos: number;
  /** Hasta cuándo está bloqueado (ms desde 1970); 0 si no lo está. */
  hasta: number;
}

export const SIN_INTENTOS: EstadoIntentos = { fallos: 0, bloqueos: 0, hasta: 0 };

/** Registra un fallo: al llegar al máximo bloquea y reinicia la cuenta de fallos. */
export function registrarFallo(e: EstadoIntentos, ahora: number): EstadoIntentos {
  const fallos = e.fallos + 1;
  if (fallos < MAX_INTENTOS) return { ...e, fallos };
  const duracion = Math.min(BLOQUEO_BASE_MS * 2 ** e.bloqueos, BLOQUEO_MAX_MS);
  return { fallos: 0, bloqueos: e.bloqueos + 1, hasta: ahora + duracion };
}

/** Segundos que faltan de bloqueo (0 si se puede intentar). */
export function segundosBloqueo(e: EstadoIntentos, ahora: number): number {
  return e.hasta > ahora ? Math.ceil((e.hasta - ahora) / 1000) : 0;
}

/** Intentos que quedan antes del próximo bloqueo. */
export const intentosRestantes = (e: EstadoIntentos) => MAX_INTENTOS - e.fallos;

export function textoBloqueo(segundos: number): string {
  if (segundos >= 60) {
    const m = Math.ceil(segundos / 60);
    return `Demasiados intentos. Espera ${m} ${m === 1 ? 'minuto' : 'minutos'} y vuelve a probar.`;
  }
  return `Demasiados intentos. Espera ${segundos} ${segundos === 1 ? 'segundo' : 'segundos'} y vuelve a probar.`;
}

export function leerEstado(crudo: string | null): EstadoIntentos {
  try {
    const e = JSON.parse(crudo ?? '') as Partial<EstadoIntentos>;
    const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
    return { fallos: n(e.fallos), bloqueos: n(e.bloqueos), hasta: n(e.hasta) };
  } catch {
    return SIN_INTENTOS;
  }
}

/** Contador guardado en el equipo (sobrevive a cerrar la app), uno por pantalla: login o recuperar. */
export function contadorIntentos(nombre: 'login' | 'recuperar' | 'pin') {
  const clave = `alquilibre_intentos_${nombre}`;
  const cargar = async () => leerEstado(await leer(clave).catch(() => null));
  return {
    /** Segundos de bloqueo pendientes (0 = puede intentar). */
    async bloqueado(ahora = Date.now()) {
      return segundosBloqueo(await cargar(), ahora);
    },
    /** Anota un fallo y devuelve el estado nuevo. */
    async fallo(ahora = Date.now()) {
      const e = registrarFallo(await cargar(), ahora);
      await guardar(clave, JSON.stringify(e)).catch(() => undefined);
      return e;
    },
    async exito() {
      await guardar(clave, JSON.stringify(SIN_INTENTOS)).catch(() => undefined);
    },
  };
}
