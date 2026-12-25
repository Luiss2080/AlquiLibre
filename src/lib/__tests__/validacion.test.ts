import {
  aNumero,
  fechaValida,
  nombreRepetido,
  puedeAsignarInquilino,
  validarInquilino,
  validarPropiedad,
} from '../validacion';

describe('aNumero', () => {
  it('lee formatos con coma y punto', () => {
    expect(aNumero('1250')).toBe(1250);
    expect(aNumero('1.250,50')).toBe(1250.5);
    expect(aNumero('300.5')).toBe(300.5);
    expect(aNumero('-5')).toBe(-5);
  });
  it('devuelve NaN si no es número', () => {
    expect(aNumero('')).toBeNaN();
    expect(aNumero('abc')).toBeNaN();
    expect(aNumero('1,2,3')).toBeNaN();
  });
});

describe('fechaValida', () => {
  it('valida fechas reales', () => {
    expect(fechaValida('2026-02-28')).toBe(true);
    expect(fechaValida('2028-02-29')).toBe(true);
    expect(fechaValida('2026-02-29')).toBe(false);
    expect(fechaValida('2026-13-01')).toBe(false);
    expect(fechaValida('01/02/2026')).toBe(false);
  });
});

describe('validarPropiedad', () => {
  const base = { nombre: ' Depto 3B ', direccion: '', monto_mensual: '1.500' };
  it('acepta datos válidos y limpia espacios', () => {
    const r = validarPropiedad(base);
    expect(r).toEqual({ ok: true, datos: { nombre: 'Depto 3B', direccion: null, monto_mensual: 1500, tipo: 'departamento' } });
  });
  it('rechaza alquiler negativo o cero (HU-01)', () => {
    const r = validarPropiedad({ ...base, monto_mensual: '-100' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores.monto_mensual).toBe('El monto debe ser mayor a 0');
    expect(validarPropiedad({ ...base, monto_mensual: '0' }).ok).toBe(false);
  });
  it('exige nombre y número', () => {
    const r = validarPropiedad({ nombre: '  ', direccion: '', monto_mensual: 'x' });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errores.nombre).toBe('Completa este campo');
      expect(r.errores.monto_mensual).toBe('Ingresa un número válido');
    }
  });
  it('redondea a 2 decimales', () => {
    const r = validarPropiedad({ ...base, monto_mensual: '10,005' });
    if (r.ok) expect(r.datos.monto_mensual).toBe(10.01);
  });
});

describe('validarInquilino', () => {
  const base = {
    nombre: 'Juan Pérez',
    telefono: '7123 4567',
    dia_cobro: '5',
    fecha_ingreso: '2026-01-10',
    garantia: '',
    fin_contrato: '',
  };
  it('acepta datos válidos con garantía por defecto 0', () => {
    const r = validarInquilino(base, 7);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.datos.propiedad_id).toBe(7);
      expect(r.datos.telefono).toBe('71234567');
      expect(r.datos.garantia).toBe(0);
      expect(r.datos.fin_contrato).toBeNull();
    }
  });
  it('valida día de cobro, teléfono y fechas', () => {
    const r = validarInquilino({ ...base, dia_cobro: '32', telefono: '12', fecha_ingreso: '2026-02-30' }, 1);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errores.dia_cobro).toBeDefined();
      expect(r.errores.telefono).toBe('Teléfono no válido');
      expect(r.errores.fecha_ingreso).toBe('Fecha no válida');
    }
  });
  it('rechaza fin de contrato anterior al ingreso', () => {
    const r = validarInquilino({ ...base, fin_contrato: '2025-12-31' }, 1);
    expect(r.ok).toBe(false);
  });
  it('rechaza garantía negativa', () => {
    expect(validarInquilino({ ...base, garantia: '-1' }, 1).ok).toBe(false);
  });
});

describe('puedeAsignarInquilino (RN-01)', () => {
  it('permite si no hay inquilinos o todos están de baja', () => {
    expect(puedeAsignarInquilino([])).toBe(true);
    expect(puedeAsignarInquilino([{ fecha_baja: '2026-01-01' }])).toBe(true);
  });
  it('bloquea si hay uno vigente', () => {
    expect(puedeAsignarInquilino([{ fecha_baja: '2026-01-01' }, { fecha_baja: null }])).toBe(false);
  });
});

describe('nombreRepetido', () => {
  const existentes = [
    { id: 1, nombre: 'Depto 3B' },
    { id: 2, nombre: 'Casa del Jardín' },
  ];
  it('detecta el mismo nombre sin importar mayúsculas, tildes ni espacios', () => {
    expect(nombreRepetido('depto  3b', existentes)).toBe(true);
    expect(nombreRepetido('casa del jardin', existentes)).toBe(true);
  });
  it('no cuenta a la misma propiedad al editarla', () => {
    expect(nombreRepetido('Depto 3B', existentes, 1)).toBe(false);
    expect(nombreRepetido('Depto 3B', existentes, 2)).toBe(true);
  });
  it('acepta nombres nuevos y vacíos', () => {
    expect(nombreRepetido('Local centro', existentes)).toBe(false);
    expect(nombreRepetido('   ', existentes)).toBe(false);
  });
});
