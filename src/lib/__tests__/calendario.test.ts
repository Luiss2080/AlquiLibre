import { cuadriculaMes, fechaLarga, leerISO, moverMes } from '../calendario';

describe('calendario', () => {
  it('rechaza fechas que no existen', () => {
    expect(leerISO('2026-02-30')).toBeNull();
    expect(leerISO('2026-2-3')).toBeNull();
    expect(leerISO('2028-02-29')).toEqual({ anio: 2028, mes: 1, dia: 29 });
  });
  it('la cuadrícula empieza el lunes y tiene 42 días', () => {
    // 1 de diciembre de 2026 es martes: la cuadrícula empieza el lunes 30 de noviembre.
    const dias = cuadriculaMes(2026, 11);
    expect(dias).toHaveLength(42);
    expect(dias[0]).toEqual({ iso: '2026-11-30', dia: 30, delMes: false });
    expect(dias[1]).toEqual({ iso: '2026-12-01', dia: 1, delMes: true });
    expect(dias.filter((d) => d.delMes)).toHaveLength(31);
  });
  it('fecha larga en español', () => {
    expect(fechaLarga('2026-03-12')).toBe('12 de marzo de 2026');
    expect(fechaLarga('')).toBe('');
  });
  it('mueve meses cruzando el año', () => {
    expect(moverMes(2026, 11, 1)).toEqual({ anio: 2027, mes: 0 });
    expect(moverMes(2026, 0, -1)).toEqual({ anio: 2025, mes: 11 });
  });
});
