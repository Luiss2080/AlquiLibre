import { INQUILINOS_DEMO, PROPIEDADES_DEMO, sembrarDatosDemo } from '../../db/demo';

/** Base falsa que solo registra los INSERT (suficiente para revisar el sembrado). */
function baseFalsa() {
  const filas: Record<string, unknown[][]> = { propiedades: [], inquilinos: [], pagos: [], ajustes: [] };
  let id = 0;
  const db = {
    getFirstAsync: async () => (filas.ajustes.length ? { valor: '1' } : null),
    runAsync: async (sql: string, ...args: unknown[]) => {
      const tabla = /INSERT INTO (\w+)/.exec(sql)?.[1];
      if (tabla) filas[tabla].push(args);
      return { lastInsertRowId: ++id, changes: 1 };
    },
    withTransactionAsync: async (fn: () => Promise<void>) => fn(),
  };
  return { db: db as never, filas };
}

describe('sembrarDatosDemo', () => {
  const hoy = new Date(2026, 11, 22);

  it('crea propiedades, inquilinos, pagos y los datos del dueño', async () => {
    const { db, filas } = baseFalsa();
    expect(await sembrarDatosDemo(db, hoy)).toBe(true);
    expect(filas.propiedades).toHaveLength(PROPIEDADES_DEMO.length);
    expect(filas.inquilinos).toHaveLength(INQUILINOS_DEMO.length);
    expect(filas.pagos.length).toBeGreaterThan(20);
    expect(filas.ajustes.map((a) => a[0])).toEqual(expect.arrayContaining(['demo_sembrado', 'duenio_nombre']));
  });

  it('numera los recibos de forma correlativa y en orden de fecha (RN-05)', async () => {
    const { db, filas } = baseFalsa();
    await sembrarDatosDemo(db, hoy);
    const recibos = filas.pagos.map((p) => p[4] as number);
    expect(recibos).toEqual(recibos.map((_, i) => i + 1));
    const fechas = filas.pagos.map((p) => p[3] as string);
    expect([...fechas].sort()).toEqual(fechas);
    expect(fechas.every((f) => f <= '2026-12-22')).toBe(true);
  });

  it('deja morosos este mes: un parcial y dos sin pagar', async () => {
    const { db, filas } = baseFalsa();
    await sembrarDatosDemo(db, hoy);
    const delMes = filas.pagos.filter((p) => p[1] === '2026-12');
    expect(delMes.map((p) => p[2])).toEqual(expect.arrayContaining([2800, 2000]));
    expect(delMes).toHaveLength(2);
  });

  it('no vuelve a sembrar si ya se hizo', async () => {
    const { db, filas } = baseFalsa();
    await sembrarDatosDemo(db, hoy);
    const antes = filas.pagos.length;
    expect(await sembrarDatosDemo(db, hoy)).toBe(false);
    expect(filas.pagos).toHaveLength(antes);
  });
});
