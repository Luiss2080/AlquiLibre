import { validarCredenciales } from '../cuenta';
jest.mock('expo-secure-store', () => ({}));

describe('validarCredenciales', () => {
  it('acepta datos válidos', () => {
    expect(validarCredenciales('luis.r', 'secreto1')).toEqual({});
    expect(validarCredenciales('Luis@mail', '123456')).toEqual({});
  });
  it('exige ambos campos', () => {
    expect(validarCredenciales('', '')).toEqual({ usuario: 'Completa este campo', clave: 'Completa este campo' });
  });
  it('rechaza usuario corto o con símbolos y clave corta', () => {
    expect(validarCredenciales('ab', '123456').usuario).toBeDefined();
    expect(validarCredenciales('lu is', '123456').usuario).toBeDefined();
    expect(validarCredenciales('luis', '12345').clave).toBe('Mínimo 6 caracteres');
  });
});
