import type { SQLiteDatabase } from 'expo-sqlite';

import { siguienteNumeroRecibo, type DatosRecibo } from '../lib/recibo';
import { estadoCobro, periodoDe, saldoPeriodo, type EstadoCobro } from '../lib/pagos';
import type { NuevoPago, Pago } from './tipos';

export interface Cobro extends EstadoCobro {
  inquilinoId: number;
  nombre: string;
  telefono: string | null;
  propiedadId: number;
  propiedad: string;
  montoMensual: number;
  diaCobro: number;
  finContrato: string | null;
}

export async function pagosDePeriodo(db: SQLiteDatabase, inquilinoId: number, periodo: string): Promise<Pago[]> {
  return db.getAllAsync<Pago>('SELECT * FROM pagos WHERE inquilino_id = ? AND periodo = ?', inquilinoId, periodo);
}

export async function saldoDe(db: SQLiteDatabase, inquilinoId: number, montoMensual: number, periodo: string): Promise<number> {
  return saldoPeriodo(montoMensual, await pagosDePeriodo(db, inquilinoId, periodo));
}

/** Registra un pago; recalcula el saldo dentro de la transacción (RN-02, RN-03). */
export async function registrarPago(db: SQLiteDatabase, d: NuevoPago, montoMensual: number): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const saldo = await saldoDe(db, d.inquilino_id, montoMensual, d.periodo);
    if (saldo <= 0) throw new Error('Este período ya está completo');
    if (d.monto > saldo) throw new Error(`El monto supera el saldo (${saldo.toFixed(2)})`);
    const numero = d.recibo_nro ?? (await proximoNumeroRecibo(db));
    const r = await db.runAsync(
      'INSERT INTO pagos (inquilino_id, periodo, monto, fecha, recibo_nro) VALUES (?, ?, ?, ?, ?)',
      d.inquilino_id,
      d.periodo,
      d.monto,
      d.fecha,
      numero,
    );
    id = r.lastInsertRowId;
  });
  return id;
}

interface FilaCobro {
  id: number;
  nombre: string;
  telefono: string | null;
  dia_cobro: number;
  fecha_ingreso: string | null;
  fin_contrato: string | null;
  propiedad_id: number;
  propiedad: string;
  monto_mensual: number;
  pagado: number;
}

/** Estado de cobro del mes actual de cada inquilino vigente con propiedad. */
export async function listarCobros(db: SQLiteDatabase, hoy: Date = new Date()): Promise<Cobro[]> {
  const periodo = periodoDe(hoy);
  const filas = await db.getAllAsync<FilaCobro>(
    `SELECT i.id, i.nombre, i.telefono, i.dia_cobro, i.fecha_ingreso, i.fin_contrato,
            p.id AS propiedad_id, p.nombre AS propiedad, p.monto_mensual,
            COALESCE((SELECT SUM(g.monto) FROM pagos g WHERE g.inquilino_id = i.id AND g.periodo = ?), 0) AS pagado
     FROM inquilinos i JOIN propiedades p ON p.id = i.propiedad_id
     WHERE i.fecha_baja IS NULL ORDER BY i.nombre`,
    periodo,
  );
  return filas.map((f) => ({
    ...estadoCobro(
      {
        montoMensual: f.monto_mensual,
        diaCobro: f.dia_cobro,
        fechaIngreso: f.fecha_ingreso,
        finContrato: f.fin_contrato,
        fechaBaja: null,
        pagosPeriodo: [{ monto: f.pagado }],
      },
      hoy,
    ),
    inquilinoId: f.id,
    nombre: f.nombre,
    telefono: f.telefono,
    propiedadId: f.propiedad_id,
    propiedad: f.propiedad,
    montoMensual: f.monto_mensual,
    diaCobro: f.dia_cobro,
    finContrato: f.fin_contrato,
  }));
}

export interface ResumenMes {
  cobrado: number;
  esperado: number;
  pendiente: number;
  morosos: number;
}

export async function resumenDelMes(db: SQLiteDatabase, hoy: Date = new Date()): Promise<ResumenMes> {
  const cobros = await listarCobros(db, hoy);
  const fila = await db.getFirstAsync<{ total: number }>('SELECT COALESCE(SUM(monto), 0) AS total FROM pagos WHERE periodo = ?', periodoDe(hoy));
  const esperado = cobros.reduce((t, c) => t + c.montoMensual, 0);
  const pendiente = cobros.reduce((t, c) => t + c.saldo, 0);
  return {
    cobrado: fila?.total ?? 0,
    esperado,
    pendiente,
    morosos: cobros.filter((c) => c.moroso).length,
  };
}

export interface PagoConInquilino extends Pago {
  inquilino: string;
}

export async function listarPagosPorPropiedad(db: SQLiteDatabase, propiedadId: number): Promise<PagoConInquilino[]> {
  return db.getAllAsync<PagoConInquilino>(
    `SELECT g.*, i.nombre AS inquilino FROM pagos g JOIN inquilinos i ON i.id = g.inquilino_id
     WHERE i.propiedad_id = ? ORDER BY g.fecha DESC, g.id DESC`,
    propiedadId,
  );
}

export async function listarUltimosPagos(db: SQLiteDatabase, limite = 3): Promise<(PagoConInquilino & { propiedad: string })[]> {
  return db.getAllAsync(
    `SELECT g.*, i.nombre AS inquilino, p.nombre AS propiedad FROM pagos g
     JOIN inquilinos i ON i.id = g.inquilino_id LEFT JOIN propiedades p ON p.id = i.propiedad_id
     ORDER BY g.fecha DESC, g.id DESC LIMIT ?`,
    limite,
  );
}

/** MAX(recibo_nro) + 1; se llama siempre dentro de la transacción que guarda el pago (F4-T1). */
async function proximoNumeroRecibo(db: SQLiteDatabase): Promise<number> {
  const f = await db.getFirstAsync<{ m: number | null }>('SELECT MAX(recibo_nro) AS m FROM pagos');
  return siguienteNumeroRecibo(f?.m ?? null);
}

/** Pagos anteriores a la Fase 4 no tienen número: se les asigna al emitir su primer recibo. */
export async function asegurarNumeroRecibo(db: SQLiteDatabase, pagoId: number): Promise<number> {
  let numero = 0;
  await db.withTransactionAsync(async () => {
    const p = await db.getFirstAsync<{ recibo_nro: number | null }>('SELECT recibo_nro FROM pagos WHERE id = ?', pagoId);
    if (!p) throw new Error('Pago no encontrado');
    if (p.recibo_nro !== null) {
      numero = p.recibo_nro;
      return;
    }
    numero = await proximoNumeroRecibo(db);
    await db.runAsync('UPDATE pagos SET recibo_nro = ? WHERE id = ?', numero, pagoId);
  });
  return numero;
}

export async function datosDeRecibo(db: SQLiteDatabase, pagoId: number): Promise<DatosRecibo & { telefono: string | null }> {
  const numero = await asegurarNumeroRecibo(db, pagoId);
  const f = await db.getFirstAsync<{
    fecha: string; periodo: string; monto: number; telefono: string | null; inquilino: string;
    propiedad: string | null; monto_mensual: number | null; inquilino_id: number;
  }>(
    `SELECT g.fecha, g.periodo, g.monto, g.inquilino_id, i.nombre AS inquilino, i.telefono,
            p.nombre AS propiedad, p.monto_mensual
     FROM pagos g JOIN inquilinos i ON i.id = g.inquilino_id LEFT JOIN propiedades p ON p.id = i.propiedad_id
     WHERE g.id = ?`,
    pagoId,
  );
  if (!f) throw new Error('Pago no encontrado');
  const pagado = await db.getFirstAsync<{ t: number }>(
    'SELECT COALESCE(SUM(monto), 0) AS t FROM pagos WHERE inquilino_id = ? AND periodo = ? AND id <= ?',
    f.inquilino_id, f.periodo, pagoId,
  );
  return {
    numero,
    fecha: f.fecha,
    inquilino: f.inquilino,
    telefono: f.telefono,
    propiedad: f.propiedad ?? '—',
    periodo: f.periodo,
    monto: f.monto,
    saldoPendiente: Math.max(0, Math.round(((f.monto_mensual ?? 0) - (pagado?.t ?? 0)) * 100) / 100),
  };
}

export interface Estadisticas {
  pagosDelMes: number;
  recibosEmitidos: number;
  propiedades: number;
  ocupadas: number;
}

export async function estadisticas(db: SQLiteDatabase, hoy: Date = new Date()): Promise<Estadisticas> {
  const uno = async (sql: string, ...p: (string | number)[]) => (await db.getFirstAsync<{ n: number }>(sql, ...p))?.n ?? 0;
  return {
    pagosDelMes: await uno('SELECT COUNT(*) AS n FROM pagos WHERE periodo = ?', periodoDe(hoy)),
    recibosEmitidos: await uno('SELECT COUNT(*) AS n FROM pagos WHERE recibo_nro IS NOT NULL'),
    propiedades: await uno('SELECT COUNT(*) AS n FROM propiedades'),
    ocupadas: await uno('SELECT COUNT(DISTINCT propiedad_id) AS n FROM inquilinos WHERE fecha_baja IS NULL AND propiedad_id IS NOT NULL'),
  };
}

/** Datos crudos para el resumen mensual (HU-06). */
export async function datosParaResumen(db: SQLiteDatabase) {
  const inquilinos = await db.getAllAsync<{ id: number; montoMensual: number; diaCobro: number; fechaIngreso: string | null; fechaBaja: string | null }>(
    `SELECT i.id, p.monto_mensual AS montoMensual, i.dia_cobro AS diaCobro, i.fecha_ingreso AS fechaIngreso, i.fecha_baja AS fechaBaja
     FROM inquilinos i JOIN propiedades p ON p.id = i.propiedad_id`,
  );
  const pagos = await db.getAllAsync<{ inquilino_id: number; periodo: string; monto: number; fecha: string; inquilino: string; propiedad: string | null }>(
    `SELECT g.inquilino_id, g.periodo, g.monto, g.fecha, i.nombre AS inquilino, p.nombre AS propiedad
     FROM pagos g JOIN inquilinos i ON i.id = g.inquilino_id LEFT JOIN propiedades p ON p.id = i.propiedad_id
     ORDER BY g.fecha`,
  );
  return { inquilinos, pagos };
}
