/** CD-05 (parte de datos): con 1.000 pagos las consultas de las listas siguen respondiendo rápido. */
import { listarCobros, listarHistorial, listarRecibos } from '../pagos';
import { basePrueba } from '../__pruebas__/sqliteNode';

it('1.000 pagos: historial, recibos y cobros en menos de 2 s (meta del SPEC)', async () => {
  const db = basePrueba();
  await db.execAsync("INSERT INTO propiedades (nombre, monto_mensual) VALUES ('Depto', 1000);");
  for (let i = 1; i <= 50; i++) await db.runAsync("INSERT INTO inquilinos (propiedad_id, nombre, fecha_baja) VALUES (1, ?, CASE WHEN ? = 50 THEN NULL ELSE '2026-01-01' END)", `Inquilino ${i}`, i);
  await db.withTransactionAsync(async () => {
    for (let n = 1; n <= 1000; n++) {
      const mes = String((n % 12) + 1).padStart(2, '0');
      await db.runAsync('INSERT INTO pagos (inquilino_id, periodo, monto, fecha, recibo_nro) VALUES (?, ?, 100, ?, ?)', (n % 50) + 1, `20${10 + (n % 16)}-${mes}`, `2026-${mes}-05`, n);
    }
  });
  const t0 = Date.now();
  const [historial, recibos, cobros] = await Promise.all([listarHistorial(db), listarRecibos(db), listarCobros(db, new Date(2026, 11, 23))]);
  expect(historial).toHaveLength(1000);
  expect(recibos).toHaveLength(1000);
  expect(cobros).toHaveLength(1);
  expect(Date.now() - t0).toBeLessThan(2000);
});
