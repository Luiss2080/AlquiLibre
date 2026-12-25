/** Respaldo de los datos de alquiler en un JSON (sin cuentas ni contraseñas). */

export const VERSION_RESPALDO = 1;

/** Columnas permitidas por tabla, en el orden de restauración (padres antes que hijos). */
export const COLUMNAS: Record<string, string[]> = {
  propiedades: ['id', 'nombre', 'direccion', 'monto_mensual', 'tipo', 'monto_nuevo', 'monto_desde'],
  inquilinos: ['id', 'propiedad_id', 'nombre', 'telefono', 'dia_cobro', 'fecha_ingreso', 'garantia', 'fin_contrato', 'fecha_baja', 'garantia_devuelta', 'garantia_nota'],
  pagos: ['id', 'inquilino_id', 'periodo', 'monto', 'fecha', 'recibo_nro', 'nota', 'metodo', 'registrado_por'],
  ajustes: ['clave', 'valor'],
  favoritos: ['tipo', 'ref_id', 'creado'],
  avisos_leidos: ['clave', 'leido'],
  reclamos: ['id', 'propiedad_id', 'inquilino_id', 'categoria', 'asunto', 'detalle', 'prioridad', 'estado', 'creado', 'actualizado', 'autor'],
  // Las fotos van antes de firmar el acta: los triggers no dejan agregar fotos a un acta firmada.
  actas: ['id', 'inquilino_id', 'tipo', 'fecha', 'nota'],
  acta_fotos: ['id', 'acta_id', 'ambiente', 'uri', 'creado'],
  actas_firmas: ['id', 'firmada'],
};
export const TABLAS_RESPALDO = Object.keys(COLUMNAS);

export type Fila = Record<string, string | number | null>;
export interface Respaldo {
  app: 'AlquiLibre';
  version: number;
  creado: string;
  tablas: Record<string, Fila[]>;
}

export function crearRespaldo(tablas: Record<string, Fila[]>, creado: string = new Date().toISOString()): Respaldo {
  return { app: 'AlquiLibre', version: VERSION_RESPALDO, creado, tablas };
}

export type ResultadoLectura = { ok: true; respaldo: Respaldo; resumen: Record<string, number> } | { ok: false; error: string };

/** Lee y valida un respaldo pegado por el usuario. Solo deja pasar columnas conocidas. */
export function leerRespaldo(texto: string): ResultadoLectura {
  let crudo: unknown;
  try {
    crudo = JSON.parse(texto.trim());
  } catch {
    return { ok: false, error: 'El texto no es un respaldo válido. Copia el archivo completo.' };
  }
  const r = crudo as Partial<Respaldo>;
  if (!r || r.app !== 'AlquiLibre' || typeof r.tablas !== 'object' || r.tablas === null) {
    return { ok: false, error: 'Este archivo no es un respaldo de AlquiLibre.' };
  }
  if (typeof r.version !== 'number' || r.version > VERSION_RESPALDO) {
    return { ok: false, error: 'El respaldo es de una versión más nueva de la app. Actualiza AlquiLibre primero.' };
  }
  const tablas: Record<string, Fila[]> = {};
  const resumen: Record<string, number> = {};
  for (const t of TABLAS_RESPALDO) {
    const filas = (r.tablas as Record<string, unknown>)[t];
    if (filas === undefined) {
      tablas[t] = [];
    } else if (!Array.isArray(filas)) {
      return { ok: false, error: `La tabla ${t} está dañada.` };
    } else {
      tablas[t] = filas.map((f) => {
        const limpia: Fila = {};
        for (const c of COLUMNAS[t]) {
          const v = (f as Record<string, unknown>)?.[c];
          limpia[c] = typeof v === 'string' || typeof v === 'number' ? v : null;
        }
        return limpia;
      });
    }
    resumen[t] = tablas[t].length;
  }
  return { ok: true, respaldo: { app: 'AlquiLibre', version: r.version, creado: String(r.creado ?? ''), tablas }, resumen };
}
