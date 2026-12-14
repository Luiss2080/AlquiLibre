import type { SQLiteDatabase } from 'expo-sqlite';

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
    const r = await db.runAsync(
      'INSERT INTO pagos (inquilino_id, periodo, monto, fecha, recibo_nro) VALUES (?, ?, ?, ?, ?)',
      d.inquilino_id,
      d.periodo,
      d.monto,
      d.fecha,
      d.recibo_nro,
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
