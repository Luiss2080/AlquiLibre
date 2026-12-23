import { actaEditable, compararActas, puedeFirmar, textoGarantia, validarCierreGarantia, type FotoActa } from '../actas';

const foto = (id: number, ambiente: string): FotoActa => ({ id, acta_id: 1, ambiente, uri: 'data:', creado: '' });

describe('actas con fotos (RP-03)', () => {
  it('un acta firmada no se edita', () => {
    expect(actaEditable({ firmada: null })).toBe(true);
    expect(actaEditable({ firmada: '2026-12-23 10:00' })).toBe(false);
    expect(actaEditable(null)).toBe(false);
  });
  it('para firmar hace falta una foto y que no esté firmada', () => {
    expect(puedeFirmar({ firmada: null }, 0)).toBe('Agrega al menos una foto antes de firmar');
    expect(puedeFirmar({ firmada: 'x' }, 3)).toBe('El acta ya está firmada');
    expect(puedeFirmar({ firmada: null }, 1)).toBeNull();
  });
  it('compara entrega y devolución por ambiente', () => {
    const r = compararActas([foto(1, 'sala'), foto(2, 'cocina')], [foto(3, 'sala')]);
    expect(r.map((g) => g.ambiente.valor)).toEqual(['sala', 'cocina']);
    expect(r[0].entrega).toHaveLength(1);
    expect(r[0].devolucion).toHaveLength(1);
    expect(r[1].devolucion).toHaveLength(0);
  });
});

describe('garantía al cerrar el contrato (RP-02)', () => {
  it('devuelta completa no pide motivo', () => {
    expect(validarCierreGarantia(2000, 'completa', '', '')).toEqual({ ok: true, devuelta: 2000, nota: null });
  });
  it('retenerla exige anotar el motivo', () => {
    expect(validarCierreGarantia(2000, 'retenida', '', '  ')).toEqual({ ok: false, errores: { nota: 'Anota por qué se retuvo la garantía' } });
    expect(validarCierreGarantia(2000, 'retenida', '', 'Pintura y vidrio roto')).toEqual({ ok: true, devuelta: 0, nota: 'Pintura y vidrio roto' });
  });
  it('en parte pide un monto entre 0 y la garantía', () => {
    expect(validarCierreGarantia(2000, 'parte', '2000', 'x').ok).toBe(false);
    expect(validarCierreGarantia(2000, 'parte', 'abc', 'x').ok).toBe(false);
    expect(validarCierreGarantia(2000, 'parte', '1.500', 'Limpieza')).toEqual({ ok: true, devuelta: 1500, nota: 'Limpieza' });
  });
  it('sin garantía no pide nada', () => {
    expect(validarCierreGarantia(0, 'retenida', '', '')).toEqual({ ok: true, devuelta: 0, nota: null });
  });
  it('arma el texto del detalle', () => {
    expect(textoGarantia(2000, null)).toBe('Sin registrar');
    expect(textoGarantia(2000, 2000)).toBe('Devuelta completa');
    expect(textoGarantia(2000, 0)).toBe('Retenida completa');
    expect(textoGarantia(2000, 1500)).toBe('Devuelta en parte (Bs 1.500,00 de Bs 2.000,00)');
    expect(textoGarantia(0, 0)).toBe('Sin garantía');
  });
});
