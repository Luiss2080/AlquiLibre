import { etiquetaRol, puede } from '../roles';

describe('permisos por rol', () => {
  it('el dueño puede todo', () => {
    expect(puede('duenio', 'gestionarPropiedades')).toBe(true);
    expect(puede('duenio', 'gestionarEquipo')).toBe(true);
    expect(puede('duenio', 'verResumen')).toBe(true);
  });
  it('el encargado cobra pero no cambia contratos ni ve ingresos', () => {
    expect(puede('encargado', 'registrarPagos')).toBe(true);
    expect(puede('encargado', 'gestionarPropiedades')).toBe(false);
    expect(puede('encargado', 'gestionarInquilinos')).toBe(false);
    expect(puede('encargado', 'verResumen')).toBe(false);
    expect(puede('encargado', 'gestionarEquipo')).toBe(false);
  });
  it('etiquetas en español', () => {
    expect(etiquetaRol('duenio')).toBe('Dueño/a');
    expect(etiquetaRol('encargado')).toBe('Encargado/a de cobros');
  });
});
