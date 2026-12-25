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
      tema: 'sistema',
      escalaTexto: 1,
    });
  });
  it('lee el tema y el tamaño de texto válidos', () => {
    expect(leerPreferencias('{"tema":"oscuro","escalaTexto":1.3}')).toMatchObject({ tema: 'oscuro', escalaTexto: 1.3 });
    expect(leerPreferencias('{"tema":"claro","escalaTexto":1.15}')).toMatchObject({ tema: 'claro', escalaTexto: 1.15 });
  });
  it('descarta temas y tamaños desconocidos', () => {
    expect(leerPreferencias('{"tema":"azul","escalaTexto":4}')).toMatchObject({ tema: 'sistema', escalaTexto: 1 });
  });
});
