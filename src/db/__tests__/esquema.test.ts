/**
 * Corre las migraciones reales sobre SQLite (node:sqlite) y comprueba las reglas que
 * cuida la base: RP-03 (un acta firmada no se modifica) y RN-08 (los pagos no se borran en cascada).
 */
import { MIGRACIONES, TRIGGERS_ACTAS } from '../schema';

type Db = { exec: (sql: string) => void; prepare: (sql: string) => { run: (...a: unknown[]) => unknown; get: (...a: unknown[]) => Record<string, unknown> } };
// node:sqlite existe desde Node 22; el require evita que Metro o los tipos lo busquen.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = jest.requireActual('node:sqlite') as { DatabaseSync: new (f: string) => Db };

function base(): Db {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  for (const m of MIGRACIONES) db.exec(m);
  db.exec("INSERT INTO propiedades (nombre, monto_mensual) VALUES ('Depto 3B', 2800);");
  db.exec("INSERT INTO inquilinos (propiedad_id, nombre, garantia) VALUES (1, 'Carla', 2800);");
  db.exec("INSERT INTO actas (inquilino_id, tipo, fecha) VALUES (1, 'entrega', '2026-12-01');");
  db.exec("INSERT INTO acta_fotos (acta_id, ambiente, uri, creado) VALUES (1, 'sala', 'data:a', 'x');");
  return db;
}

describe('esquema de la base', () => {
  it('un acta sin firmar se puede editar', () => {
    const db = base();
    db.exec("UPDATE actas SET nota = 'Con dos llaves' WHERE id = 1;");
    db.exec("INSERT INTO acta_fotos (acta_id, ambiente, uri, creado) VALUES (1, 'cocina', 'data:b', 'x');");
    expect(db.prepare('SELECT COUNT(*) AS n FROM acta_fotos').get().n).toBe(2);
  });

  it('un acta firmada no se modifica ni cambia sus fotos (RP-03)', () => {
    const db = base();
    db.exec("UPDATE actas SET firmada = '2026-12-23 10:00' WHERE id = 1;");
    expect(() => db.exec("UPDATE actas SET nota = 'cambio' WHERE id = 1;")).toThrow('Un acta firmada no se modifica');
    expect(() => db.exec("INSERT INTO acta_fotos (acta_id, ambiente, uri, creado) VALUES (1, 'sala', 'data:c', 'x');")).toThrow('Un acta firmada no se modifica');
    expect(() => db.exec('DELETE FROM acta_fotos WHERE id = 1;')).toThrow('Un acta firmada no se modifica');
  });

  it('una sola acta de cada tipo por inquilino', () => {
    const db = base();
    expect(() => db.exec("INSERT INTO actas (inquilino_id, tipo, fecha) VALUES (1, 'entrega', '2026-12-02');")).toThrow();
    db.exec("INSERT INTO actas (inquilino_id, tipo, fecha) VALUES (1, 'devolucion', '2026-12-02');");
  });

  it('la restauración puede quitar y volver a crear los triggers', () => {
    const db = base();
    db.exec("UPDATE actas SET firmada = 'x' WHERE id = 1;");
    db.exec('DROP TRIGGER acta_firmada_no_cambia; DROP TRIGGER acta_firmada_sin_fotos_nuevas; DROP TRIGGER acta_firmada_sin_borrar_fotos;');
    db.exec('DELETE FROM acta_fotos; DELETE FROM actas;');
    db.exec(TRIGGERS_ACTAS);
    db.exec("INSERT INTO actas (id, inquilino_id, tipo, fecha, firmada) VALUES (1, 1, 'entrega', 'x', 'y');");
    expect(() => db.exec("UPDATE actas SET nota = 'z' WHERE id = 1;")).toThrow();
  });

  it('guarda qué pasó con la garantía al dar de baja (RP-02)', () => {
    const db = base();
    db.exec("UPDATE inquilinos SET fecha_baja = '2026-12-23', garantia_devuelta = 0, garantia_nota = 'Pintura' WHERE id = 1;");
    expect(db.prepare('SELECT garantia_devuelta, garantia_nota FROM inquilinos WHERE id = 1').get()).toEqual(expect.objectContaining({ garantia_devuelta: 0, garantia_nota: 'Pintura' }));
  });

  it('no deja borrar un inquilino con pagos (RN-08)', () => {
    const db = base();
    db.exec("INSERT INTO pagos (inquilino_id, periodo, monto, fecha) VALUES (1, '2026-12', 2800, '2026-12-05');");
    expect(() => db.exec('DELETE FROM inquilinos WHERE id = 1;')).toThrow();
  });
});
