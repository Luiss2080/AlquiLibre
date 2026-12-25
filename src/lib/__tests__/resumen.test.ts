import { resumenMes, ultimosPeriodos, vigenteEn } from '../resumen';

const juan = { id: 1, montoMensual: 500, diaCobro: 5, fechaIngreso: '2026-01-10', fechaBaja: null };
const ana = { id: 2, montoMensual: 700, diaCobro: 5, fechaIngreso: '2026-10-01', fechaBaja: '2026-11-15' };
const pagos = [
  { inquilino_id: 1, periodo: '2026-10', monto: 500 },
  { inquilino_id: 1, periodo: '2026-11', monto: 300 },
  { inquilino_id: 2, periodo: '2026-10', monto: 700 },
];

describe('resumenMes (HU-06)', () => {
  it('octubre: todo cobrado, sin morosos', () => {
    expect(resumenMes('2026-10', [juan, ana], pagos)).toEqual({ periodo: '2026-10', cobrado: 1200, esperado: 1200, pendiente: 0, morosos: 0 });
  });
  it('noviembre: pago parcial de Juan y Ana sin pagar → pendiente y 2 morosos', () => {
    expect(resumenMes('2026-11', [juan, ana], pagos)).toEqual({ periodo: '2026-11', cobrado: 300, esperado: 1200, pendiente: 900, morosos: 2 });
  });
  it('mes actual: moroso solo si ya pasó su día de cobro (RN-04), como en Inicio', () => {
    expect(resumenMes('2026-12', [juan], [], new Date(2026, 11, 8)).morosos).toBe(1);
    expect(resumenMes('2026-12', [juan], [], new Date(2026, 11, 3)).morosos).toBe(0);
  });
  it('un mes sin inquilinos vigentes da ceros', () => {
    expect(resumenMes('2025-01', [juan, ana], pagos)).toEqual({ periodo: '2025-01', cobrado: 0, esperado: 0, pendiente: 0, morosos: 0 });
  });
});

describe('vigenteEn', () => {
  it('respeta ingreso y baja por mes', () => {
    expect(vigenteEn(ana, '2026-09')).toBe(false);
    expect(vigenteEn(ana, '2026-11')).toBe(true);
    expect(vigenteEn(ana, '2026-12')).toBe(false);
  });
});

describe('ultimosPeriodos', () => {
  it('cruza el cambio de año', () => {
    expect(ultimosPeriodos(3, new Date(2026, 0, 15))).toEqual(['2026-01', '2025-12', '2025-11']);
  });
});
