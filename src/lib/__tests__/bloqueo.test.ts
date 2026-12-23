import { debeBloquear, GRACIA_SEGUNDOS, leerConfig, validarPin } from '../bloqueo';

jest.mock('../almacen', () => ({ leer: jest.fn(), guardar: jest.fn(), borrar: jest.fn() }));
jest.mock('expo-local-authentication', () => ({}));
jest.mock('expo-crypto', () => ({}));

describe('bloqueo con PIN (RN-09)', () => {
  it('pide de 4 a 6 números', () => {
    expect(validarPin('123')).toBe('El PIN tiene de 4 a 6 números');
    expect(validarPin('12a4')).toBe('El PIN tiene de 4 a 6 números');
    expect(validarPin('1234567')).toBe('El PIN tiene de 4 a 6 números');
    expect(validarPin('2580')).toBeNull();
    expect(validarPin('739215')).toBeNull();
  });

  it('rechaza PIN obvios y los que no coinciden', () => {
    expect(validarPin('1111')).toBe('Elige un PIN menos obvio');
    expect(validarPin('1234')).toBe('Elige un PIN menos obvio');
    expect(validarPin('4321')).toBe('Elige un PIN menos obvio');
    expect(validarPin('2580', '2581')).toBe('Los PIN no coinciden');
    expect(validarPin('2580', '2580')).toBeNull();
  });

  it('bloquea al volver tras el tiempo de gracia, no antes', () => {
    const salio = 1_000_000;
    expect(debeBloquear(true, salio, salio + (GRACIA_SEGUNDOS - 1) * 1000)).toBe(false);
    expect(debeBloquear(true, salio, salio + GRACIA_SEGUNDOS * 1000)).toBe(true);
    expect(debeBloquear(false, salio, salio + 10 * 60_000)).toBe(false);
    expect(debeBloquear(true, null, salio)).toBe(false);
  });

  it('lee la configuración guardada y descarta la rota', () => {
    expect(leerConfig('{"sal":"ab","hash":"cd","biometria":true}')).toEqual({ sal: 'ab', hash: 'cd', biometria: true });
    expect(leerConfig('{"sal":"ab"}')).toBeNull();
    expect(leerConfig('{roto')).toBeNull();
    expect(leerConfig(null)).toBeNull();
  });
});
