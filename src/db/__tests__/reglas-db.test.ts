/** Reglas de negocio con las funciones reales de la capa de datos sobre SQLite. */
import { abrirActa, agregarFoto, firmarActa } from '../actas';
import { crearInquilino, darDeBaja, ERROR_CON_ACTA, ERROR_CON_PAGOS, ERROR_OCUPADA, eliminarInquilino, obtenerInquilino } from '../inquilinos';
import { registrarPago } from '../pagos';
import { basePrueba } from '../__pruebas__/sqliteNode';

const inquilino = (nombre: string) => ({ propiedad_id: 1, nombre, telefono: null, dia_cobro: 5, fecha_ingreso: '2026-10-01', garantia: 2800, fin_contrato: null });
const pago = (monto: number, periodo = '2026-12') => ({ inquilino_id: 1, periodo, monto, fecha: '2026-12-05', recibo_nro: null, nota: null, metodo: 'efectivo', registrado_por: 'duena' });

async function preparar() {
  const db = basePrueba();
  await db.runAsync("INSERT INTO propiedades (nombre, monto_mensual) VALUES ('Depto 3B', 500)");
  await crearInquilino(db, inquilino('Carla'));
  return db;
}

describe('reglas en la base', () => {
  it('RN-01: no se asigna un segundo inquilino vigente; tras la baja sí', async () => {
    const db = await preparar();
    await expect(crearInquilino(db, inquilino('Otro'))).rejects.toThrow(ERROR_OCUPADA);
    await darDeBaja(db, 1, '2026-12-23');
    await expect(crearInquilino(db, inquilino('Otro'))).resolves.toBeGreaterThan(1);
  });

  it('RN-02 y RN-03: pago parcial deja saldo y no se completa dos veces', async () => {
    const db = await preparar();
    await registrarPago(db, pago(300), 500);
    await expect(registrarPago(db, pago(300), 500)).rejects.toThrow('El monto supera el saldo');
    await registrarPago(db, pago(200), 500);
    await expect(registrarPago(db, pago(1), 500)).rejects.toThrow('Este período ya está completo');
  });

  it('RN-05: los recibos son correlativos y no se repiten', async () => {
    const db = await preparar();
    await registrarPago(db, pago(500, '2026-11'), 500);
    await registrarPago(db, pago(500, '2026-12'), 500);
    const filas = await db.getAllAsync<{ recibo_nro: number }>('SELECT recibo_nro FROM pagos ORDER BY id');
    expect(filas.map((f) => f.recibo_nro)).toEqual([1, 2]);
  });

  it('RN-08: con pagos no se borra; se da de baja conservando el historial', async () => {
    const db = await preparar();
    await registrarPago(db, pago(500), 500);
    await expect(eliminarInquilino(db, 1)).rejects.toThrow(ERROR_CON_PAGOS);
    await darDeBaja(db, 1, '2026-12-23', { devuelta: 2000, nota: 'Pintura' });
    expect(await obtenerInquilino(db, 1)).toEqual(expect.objectContaining({ fecha_baja: '2026-12-23', garantia_devuelta: 2000, garantia_nota: 'Pintura' }));
    expect((await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM pagos'))?.n).toBe(1);
  });

  it('RP-03: un inquilino con acta firmada no se borra; sin pagos ni acta, sí', async () => {
    const db = await preparar();
    const acta = await abrirActa(db, 1, 'entrega');
    await agregarFoto(db, acta.id, 'sala', 'data:a');
    await firmarActa(db, acta.id);
    await expect(agregarFoto(db, acta.id, 'sala', 'data:b')).rejects.toThrow('Un acta firmada no se modifica');
    await expect(eliminarInquilino(db, 1)).rejects.toThrow(ERROR_CON_ACTA);
    await db.runAsync("INSERT INTO propiedades (nombre, monto_mensual) VALUES ('Casa', 900)");
    const id = await crearInquilino(db, { ...inquilino('Libre'), propiedad_id: 2 });
    await eliminarInquilino(db, id);
    expect(await obtenerInquilino(db, id)).toBeNull();
  });
});
