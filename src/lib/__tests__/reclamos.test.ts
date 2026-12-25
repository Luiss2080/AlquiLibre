import { categoriaDe, siguienteEstado, validarReclamo } from '../reclamos';

jest.mock('@expo/vector-icons', () => ({}));

describe('reclamos', () => {
  it('valida el asunto', () => {
    expect(validarReclamo({ asunto: 'no', detalle: '' }).asunto).toBeDefined();
    expect(validarReclamo({ asunto: 'Gotea la ducha', detalle: '' })).toEqual({});
    expect(validarReclamo({ asunto: 'Gotea', detalle: 'x'.repeat(601) }).detalle).toBe('Máximo 600 caracteres');
  });
  it('seguimiento: abierto, en curso, resuelto y reabrir', () => {
    expect(siguienteEstado('abierto')).toBe('en_curso');
    expect(siguienteEstado('en_curso')).toBe('resuelto');
    expect(siguienteEstado('resuelto')).toBe('abierto');
  });
  it('categoría desconocida cae en «Otro»', () => {
    expect(categoriaDe('xyz').texto).toBe('Otro');
  });
});
