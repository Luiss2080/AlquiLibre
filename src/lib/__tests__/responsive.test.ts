import { calcularDiseno } from '../../ui/responsive';

describe('calcularDiseno', () => {
  it('celular: una columna y ancho completo', () => {
    const d = calcularDiseno(412, 915);
    expect(d.tablet).toBe(false);
    expect(d.columnas).toBe(1);
    expect(d.anchoContenido).toBe(412);
  });
  it('tablet vertical: dos columnas', () => {
    const d = calcularDiseno(820, 1180);
    expect(d.tablet).toBe(true);
    expect(d.columnas).toBe(2);
  });
  it('tablet horizontal: el contenido se limita y usa tres columnas', () => {
    const d = calcularDiseno(1180, 820);
    expect(d.anchoContenido).toBe(920);
    expect(d.columnas).toBe(3);
  });
});
