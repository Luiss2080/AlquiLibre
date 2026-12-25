import { diaDeCobro, diasParaVencer, estadoCobro, periodoDe, saldoPeriodo, validarPago } from '../pagos';

const base = { montoMensual: 500, diaCobro: 5, fechaIngreso: '2026-01-01', finContrato: null, fechaBaja: null, pagosPeriodo: [] };
const dia = (d: number) => new Date(2026, 11, d); // diciembre 2026

describe('periodo y día de cobro', () => {
  it('formatea AAAA-MM', () => {
    expect(periodoDe(new Date(2026, 0, 31))).toBe('2026-01');
    expect(periodoDe(new Date(2026, 11, 1))).toBe('2026-12');
  });
  it('día 31 usa el último día en meses cortos y bisiesto', () => {
    expect(diaDeCobro(2026, 2, 31)).toBe(28);
    expect(diaDeCobro(2028, 2, 31)).toBe(29);
    expect(diaDeCobro(2026, 4, 31)).toBe(30);
    expect(diaDeCobro(2026, 12, 31)).toBe(31);
  });
});

describe('saldoPeriodo (RN-03)', () => {
  it('pago parcial deja saldo pendiente', () => {
    expect(saldoPeriodo(500, [{ monto: 300 }])).toBe(200);
  });
  it('completo o excedido da 0', () => {
    expect(saldoPeriodo(500, [{ monto: 300 }, { monto: 200 }])).toBe(0);
    expect(saldoPeriodo(500, [{ monto: 600 }])).toBe(0);
  });
  it('redondea a 2 decimales', () => {
    expect(saldoPeriodo(100, [{ monto: 33.33 }, { monto: 33.33 }])).toBe(33.34);
  });
});

describe('estadoCobro (RN-04) — 5 casos del criterio de salida', () => {
  it('al día: pagó completo', () => {
    const e = estadoCobro({ ...base, pagosPeriodo: [{ monto: 500 }] }, dia(8));
    expect(e).toMatchObject({ moroso: false, saldo: 0, diasAtraso: 0 });
  });
  it('atrasado: día 8 sin pago, cobro el 5 → 3 días (HU-03)', () => {
    expect(estadoCobro(base, dia(8))).toMatchObject({ moroso: true, diasAtraso: 3, saldo: 500 });
  });
  it('parcial: 300 de 500 → moroso con saldo 200', () => {
    expect(estadoCobro({ ...base, pagosPeriodo: [{ monto: 300 }] }, dia(8))).toMatchObject({ moroso: true, saldo: 200 });
  });
  it('sin pago pero antes del día de cobro: no es moroso', () => {
    expect(estadoCobro(base, dia(3)).moroso).toBe(false);
    expect(estadoCobro(base, dia(5)).moroso).toBe(false); // el mismo día aún no
  });
  it('contrato vencido con saldo sigue moroso y se marca', () => {
    const e = estadoCobro({ ...base, finContrato: '2026-11-30' }, dia(8));
    expect(e).toMatchObject({ moroso: true, contratoVencido: true });
  });
  it('de baja no es moroso', () => {
    expect(estadoCobro({ ...base, fechaBaja: '2026-12-01' }, dia(20)).moroso).toBe(false);
  });
  it('ingresó después del día de cobro del mes: no es moroso este mes', () => {
    expect(estadoCobro({ ...base, fechaIngreso: '2026-12-07' }, dia(20)).moroso).toBe(false);
  });
  it('día 31 en febrero se cobra el 28', () => {
    const feb = (d: number) => new Date(2026, 1, d);
    expect(estadoCobro({ ...base, diaCobro: 31 }, feb(28)).moroso).toBe(false); // el día 28 aún no
    expect(estadoCobro({ ...base, diaCobro: 31 }, new Date(2026, 3, 30)).moroso).toBe(false); // abril: cobro el 30, aún no
    expect(estadoCobro({ ...base, diaCobro: 31 }, new Date(2026, 2, 1)).moroso).toBe(false); // marzo: cobro recién el 31
  });
});

describe('validarPago (RN-02)', () => {
  const ok = { periodo: '2026-12', monto: '300', fecha: '2026-12-08', saldo: 500 };
  it('acepta un pago parcial', () => {
    expect(validarPago(ok)).toEqual({ ok: true, monto: 300 });
  });
  it('rechaza período ya completo', () => {
    const r = validarPago({ ...ok, saldo: 0 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores.periodo).toBe('Este período ya está completo');
  });
  it('rechaza monto mayor al saldo, cero y formatos malos', () => {
    expect(validarPago({ ...ok, monto: '501' }).ok).toBe(false);
    expect(validarPago({ ...ok, monto: '0' }).ok).toBe(false);
    expect(validarPago({ ...ok, periodo: '2026-13' }).ok).toBe(false);
    expect(validarPago({ ...ok, fecha: '2026-02-30' }).ok).toBe(false);
  });
  it('rechaza una fecha de pago posterior a hoy', () => {
    const hoy = new Date(2026, 11, 8);
    expect(validarPago(ok, hoy).ok).toBe(true);
    const r = validarPago({ ...ok, fecha: '2026-12-09' }, hoy);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores.fecha).toBe('La fecha del pago no puede ser posterior a hoy');
  });
});

describe('diasParaVencer', () => {
  it('cuenta días, 0 el mismo día, negativo si venció y null si es indefinido', () => {
    expect(diasParaVencer('2026-12-16', dia(13))).toBe(3);
    expect(diasParaVencer('2026-12-13', dia(13))).toBe(0);
    expect(diasParaVencer('2026-12-01', dia(13))).toBe(-12);
    expect(diasParaVencer(null, dia(13))).toBeNull();
  });
});
