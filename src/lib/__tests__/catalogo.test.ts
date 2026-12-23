import { coincide, metodoDe, normalizarTexto, tipoDe, TIPOS_PROPIEDAD } from '../catalogo';

describe('catálogo de tipos', () => {
  it('tiene seis tipos y uno por defecto', () => {
    expect(TIPOS_PROPIEDAD).toHaveLength(6);
    expect(tipoDe('casa').texto).toBe('Casa');
    expect(tipoDe('desconocido').valor).toBe('departamento');
    expect(tipoDe(null).valor).toBe('departamento');
  });
  it('métodos de pago', () => {
    expect(metodoDe('qr').texto).toBe('QR');
    expect(metodoDe(undefined).valor).toBe('efectivo');
  });
});

describe('búsqueda', () => {
  it('ignora tildes y mayúsculas', () => {
    expect(normalizarTexto('  Lucía MAMANI ')).toBe('lucia mamani');
    expect(coincide('lucia', 'Lucía Mamani')).toBe(true);
    expect(coincide('CAÑOTO', null, 'Av. Cañoto 77')).toBe(true);
  });
  it('vacía coincide con todo y busca en números', () => {
    expect(coincide('', 'x')).toBe(true);
    expect(coincide('12', 'Depto', 120)).toBe(true);
    expect(coincide('zzz', 'Depto 3B', undefined)).toBe(false);
  });
});
