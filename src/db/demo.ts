import type { SQLiteDatabase } from 'expo-sqlite';

/** Base de alquileres de la cuenta de demostración «Dueña» (ver docs/CREDENCIALES.md). */
export const BASE_DEMO_CON_DATOS = 'alquilibre-demo-duena.db';

const MARCA = 'demo_sembrado';

const iso = (f: Date) =>
  `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
const periodo = (f: Date) => iso(f).slice(0, 7);
/** Fecha del mes desplazado `meses` respecto de hoy, en el día indicado (máximo 28). */
const enMes = (hoy: Date, meses: number, dia: number) => new Date(hoy.getFullYear(), hoy.getMonth() + meses, Math.min(dia, 28));
const enDias = (hoy: Date, dias: number) => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + dias);

type PropiedadDemo = { clave: string; nombre: string; tipo: string; direccion: string; monto: number };
type InquilinoDemo = {
  propiedad: string;
  nombre: string;
  telefono: string;
  dia: number;
  /** Meses atrás en que entró. */
  ingreso: number;
  /** Días desde hoy hasta el fin de contrato (null = indefinido). */
  fin: number | null;
  garantia: number;
  /** Meses atrás en que se fue (null = vigente). */
  baja?: number;
  /** Lo que pagó este mes (0 = nada). */
  pagadoEsteMes: number;
  /** Meses anteriores con pago parcial: meses atrás → monto. */
  parciales?: Record<number, number>;
};

/** Propiedades sin marcas reales, en una ciudad genérica de Bolivia. */
export const PROPIEDADES_DEMO: PropiedadDemo[] = [
  { clave: 'depto3b', nombre: 'Depto 3B', tipo: 'departamento', direccion: 'Av. Las Palmas 450, piso 3', monto: 2800 },
  { clave: 'casa', nombre: 'Casa del jardín', tipo: 'casa', direccion: 'Calle Los Tajibos 12', monto: 4500 },
  { clave: 'cuarto5', nombre: 'Cuarto 5', tipo: 'cuarto', direccion: 'Calle Ayacucho 230', monto: 800 },
  { clave: 'local1', nombre: 'Local 1', tipo: 'local', direccion: 'Av. Cañoto 77, planta baja', monto: 3500 },
  { clave: 'oficina', nombre: 'Oficina 202', tipo: 'oficina', direccion: 'Calle Junín 15, segundo piso', monto: 2200 },
  { clave: 'garaje', nombre: 'Garaje 4', tipo: 'garaje', direccion: 'Calle Ayacucho 230, fondo', monto: 350 },
  { clave: 'depto1a', nombre: 'Depto 1A', tipo: 'departamento', direccion: 'Av. Las Palmas 450, piso 1', monto: 2400 },
];

export const INQUILINOS_DEMO: InquilinoDemo[] = [
  { propiedad: 'depto3b', nombre: 'Carla Vaca', telefono: '70011223', dia: 5, ingreso: 14, fin: 25, garantia: 2800, pagadoEsteMes: 2800 },
  { propiedad: 'casa', nombre: 'Jorge Suárez', telefono: '71122334', dia: 10, ingreso: 8, fin: null, garantia: 4500, pagadoEsteMes: 2000, parciales: { 2: 3000 } },
  { propiedad: 'cuarto5', nombre: 'Lucía Mamani', telefono: '72233445', dia: 1, ingreso: 6, fin: 5, garantia: 800, pagadoEsteMes: 0 },
  { propiedad: 'local1', nombre: 'Pedro Gutiérrez', telefono: '73344556', dia: 15, ingreso: 12, fin: -10, garantia: 7000, pagadoEsteMes: 0 },
  { propiedad: 'oficina', nombre: 'Valeria Rojas', telefono: '74455667', dia: 28, ingreso: 3, fin: 200, garantia: 2200, pagadoEsteMes: 0 },
  { propiedad: 'depto1a', nombre: 'Mario Antelo', telefono: '75566778', dia: 8, ingreso: 14, fin: null, garantia: 2400, baja: 2, pagadoEsteMes: 0 },
];

const METODOS = ['efectivo', 'transferencia', 'qr'] as const;
const NOTAS = ['Pagó en ventanilla del edificio', 'Transferencia con comprobante', null, null, 'Adelantó por viaje'];

/**
 * Siembra la base de la cuenta «Dueña»: 7 propiedades (2 libres), 5 inquilinos vigentes
 * (3 morosos, uno con contrato vencido, dos por vencer) y 6 meses de pagos con recibos.
 * Solo la primera vez: si la dueña borra datos, no se vuelven a crear.
 */
export async function sembrarDatosDemo(db: SQLiteDatabase, hoy: Date = new Date()): Promise<boolean> {
  const hecho = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', MARCA);
  if (hecho) return false;

  await db.withTransactionAsync(async () => {
    const ids: Record<string, number> = {};
    for (const p of PROPIEDADES_DEMO) {
      const r = await db.runAsync(
        'INSERT INTO propiedades (nombre, direccion, monto_mensual, tipo) VALUES (?, ?, ?, ?)',
        p.nombre, p.direccion, p.monto, p.tipo,
      );
      ids[p.clave] = r.lastInsertRowId;
    }

    const pagos: { inquilino: number; periodo: string; monto: number; fecha: string; metodo: string; nota: string | null; por: string }[] = [];
    let n = 0;
    for (const i of INQUILINOS_DEMO) {
      const prop = PROPIEDADES_DEMO.find((p) => p.clave === i.propiedad)!;
      const ingreso = enMes(hoy, -i.ingreso, Math.max(1, i.dia - 3));
      const baja = i.baja !== undefined ? enMes(hoy, -i.baja, 20) : null;
      const r = await db.runAsync(
        `INSERT INTO inquilinos (propiedad_id, nombre, telefono, dia_cobro, fecha_ingreso, garantia, fin_contrato, fecha_baja)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        ids[i.propiedad], i.nombre, i.telefono, i.dia, iso(ingreso), i.garantia,
        i.fin === null ? null : iso(enDias(hoy, i.fin)), baja ? iso(baja) : null,
      );
      const id = r.lastInsertRowId;
      // Seis meses de historial (o desde que entró, o hasta que se fue).
      for (let k = 5; k >= 0; k--) {
        if (k > i.ingreso - 1 && k !== 0) continue;
        if (i.baja !== undefined && k < i.baja) continue;
        const monto = k === 0 ? i.pagadoEsteMes : i.parciales?.[k] ?? prop.monto;
        if (monto <= 0) continue;
        const fecha = enMes(hoy, -k, i.dia + (n % 3));
        if (k === 0 && fecha > hoy) continue;
        pagos.push({
          inquilino: id,
          periodo: periodo(enMes(hoy, -k, 1)),
          monto,
          fecha: iso(k === 0 && fecha > hoy ? hoy : fecha),
          metodo: METODOS[n % 3],
          nota: NOTAS[n % NOTAS.length],
          por: n % 4 === 0 ? 'Mario Quispe' : 'Rosa Méndez',
        });
        n++;
      }
    }

    // Recibos correlativos en orden de fecha (RN-05).
    pagos.sort((a, b) => a.fecha.localeCompare(b.fecha));
    let recibo = 1;
    for (const g of pagos) {
      await db.runAsync(
        'INSERT INTO pagos (inquilino_id, periodo, monto, fecha, recibo_nro, metodo, nota, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        g.inquilino, g.periodo, g.monto, g.fecha, recibo++, g.metodo, g.nota, g.por,
      );
    }

    const ajustes: [string, string][] = [
      [MARCA, '1'],
      ['duenio_nombre', 'Rosa Méndez'],
      ['duenio_telefono', '70012345'],
      ['duenio_ci', '4567890 SC'],
    ];
    for (const [c, v] of ajustes) {
      await db.runAsync('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', c, v);
    }
  });
  return true;
}
