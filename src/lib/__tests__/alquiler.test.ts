import { montoDelPeriodo, periodoSiguiente, planCambioAlquiler } from '../alquiler';

const hoy = new Date(2026, 11, 23); // 23/12/2026

describe('cambio de alquiler a mitad de contrato (SPEC §7)', () => {
  it('el período siguiente cruza el año', () => {
    expect(periodoSiguiente(hoy)).toBe('2027-01');
    expect(periodoSiguiente(new Date(2026, 0, 31))).toBe('2026-02');
  });
  it('con inquilino, el nuevo monto queda programado para el próximo período', () => {
    expect(planCambioAlquiler(2800, 3000, true, hoy)).toEqual({ monto_mensual: 2800, monto_nuevo: 3000, monto_desde: '2027-01' });
  });
  it('libre, cambia en el acto', () => {
    expect(planCambioAlquiler(2800, 3000, false, hoy)).toEqual({ monto_mensual: 3000, monto_nuevo: null, monto_desde: null });
  });
  it('volver al monto actual cancela el cambio programado', () => {
    expect(planCambioAlquiler(2800, 2800, true, hoy)).toEqual({ monto_mensual: 2800, monto_nuevo: null, monto_desde: null });
  });
  it('cada período usa su monto', () => {
    const plan = planCambioAlquiler(2800, 3000, true, hoy);
    expect(montoDelPeriodo(plan, '2026-12')).toBe(2800);
    expect(montoDelPeriodo(plan, '2027-01')).toBe(3000);
    expect(montoDelPeriodo(plan, '2027-05')).toBe(3000);
  });
});
