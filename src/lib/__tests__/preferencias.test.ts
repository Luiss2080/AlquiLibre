import { leerPreferencias, PREFERENCIAS_INICIALES } from '../preferencias';

jest.mock('../almacen', () => ({ leer: jest.fn(), guardar: jest.fn(), borrar: jest.fn() }));

describe('leerPreferencias', () => {
  it('sin datos usa los valores iniciales', () => {
    expect(leerPreferencias(null)).toEqual(PREFERENCIAS_INICIALES);
  });
  it('JSON roto no rompe la app', () => {
    expect(leerPreferencias('{no es json')).toEqual(PREFERENCIAS_INICIALES);
  });
  it('lee solo valores booleanos verdaderos', () => {
    expect(leerPreferencias('{"ocultarMontos":true,"reducirMovimiento":"si"}')).toEqual({
      reducirMovimiento: false,
      ocultarMontos: true,
      bienvenidaVista: false,
    });
  });
});
