import { nombreMes, saludoPorHora } from '../saludo';

describe('saludoPorHora', () => {
  it('cubre mañana, tarde y noche', () => {
    expect(saludoPorHora(5)).toBe('Buenos días');
    expect(saludoPorHora(11)).toBe('Buenos días');
    expect(saludoPorHora(12)).toBe('Buenas tardes');
    expect(saludoPorHora(18)).toBe('Buenas tardes');
    expect(saludoPorHora(19)).toBe('Buenas noches');
    expect(saludoPorHora(0)).toBe('Buenas noches');
    expect(saludoPorHora(4)).toBe('Buenas noches');
  });
});

describe('nombreMes', () => {
  it('devuelve el mes en español', () => {
    expect(nombreMes(new Date(2026, 11, 13))).toBe('diciembre');
    expect(nombreMes(new Date(2026, 0, 1))).toBe('enero');
  });
});
