
import { pinValido } from '../bloqueo';
jest.mock('expo-local-authentication', () => ({}));
jest.mock('expo-secure-store', () => ({}));

describe('pinValido', () => {
  it('acepta solo 4 dígitos', () => {
    expect(pinValido('1234')).toBe(true);
    expect(pinValido('123')).toBe(false);
    expect(pinValido('12345')).toBe(false);
    expect(pinValido('12a4')).toBe(false);
    expect(pinValido('')).toBe(false);
  });
});
