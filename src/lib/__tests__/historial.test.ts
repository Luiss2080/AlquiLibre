import { agruparPorDia, desdeRango, filtrarHistorial, type PagoFiltrable } from '../historial';

const hoy = new Date(2026, 11, 20);
const p = (id: number, fecha: string, monto: number, metodo = 'efectivo', inquilino = 'Carla'): PagoFiltrable => ({
  id, fecha, monto, metodo, inquilino, periodo: fecha.slice(0, 7), propiedad: 'Depto', recibo_nro: id,
});
const pagos = [p(1, '2026-12-05', 500), p(2, '2026-11-03', 800, 'qr', 'Luis'), p(3, '2026-06-10', 300), p(4, '2026-12-05', 900, 'transferencia')];

describe('historial', () => {
  it('rangos', () => {
    expect(desdeRango('mes', hoy)).toBe('2026-12-01');
    expect(desdeRango('tres', hoy)).toBe('2026-10-01');
    expect(desdeRango('anio', hoy)).toBe('2026-01-01');
    expect(desdeRango('todo', hoy)).toBeNull();
  });
  it('filtra por método, rango y texto', () => {
    const base = { metodo: 'todos', rango: 'todo' as const, busqueda: '', orden: 'recientes' as const };
    expect(filtrarHistorial(pagos, { ...base, metodo: 'qr' }, hoy).map((x) => x.id)).toEqual([2]);
    expect(filtrarHistorial(pagos, { ...base, rango: 'mes' }, hoy).map((x) => x.id)).toEqual([4, 1]);
    expect(filtrarHistorial(pagos, { ...base, busqueda: 'luis' }, hoy).map((x) => x.id)).toEqual([2]);
  });
  it('ordena por monto', () => {
    const base = { metodo: 'todos', rango: 'todo' as const, busqueda: '' };
    expect(filtrarHistorial(pagos, { ...base, orden: 'mayor' }, hoy)[0].id).toBe(4);
    expect(filtrarHistorial(pagos, { ...base, orden: 'menor' }, hoy)[0].id).toBe(3);
  });
  it('agrupa por día', () => {
    const g = agruparPorDia(filtrarHistorial(pagos, { metodo: 'todos', rango: 'todo', busqueda: '', orden: 'recientes' }, hoy));
    expect(g.map((x) => [x.fecha, x.pagos.length])).toEqual([['2026-12-05', 2], ['2026-11-03', 1], ['2026-06-10', 1]]);
  });
});
