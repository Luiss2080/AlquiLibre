import { crearRespaldo, leerRespaldo } from '../respaldo';

describe('respaldo', () => {
  it('ida y vuelta conserva los datos', () => {
    const r = crearRespaldo({ propiedades: [{ id: 1, nombre: 'Depto', direccion: null, monto_mensual: 500, tipo: 'casa' }] }, '2026-12-23');
    const l = leerRespaldo(JSON.stringify(r));
    expect(l.ok).toBe(true);
    if (l.ok) {
      expect(l.respaldo.tablas.propiedades[0].nombre).toBe('Depto');
      expect(l.resumen.propiedades).toBe(1);
      expect(l.resumen.pagos).toBe(0);
    }
  });
  it('rechaza texto que no es JSON o de otra app', () => {
    expect(leerRespaldo('hola').ok).toBe(false);
    expect(leerRespaldo('{"app":"Otra","version":1,"tablas":{}}').ok).toBe(false);
    expect(leerRespaldo('{"app":"AlquiLibre","version":99,"tablas":{}}').ok).toBe(false);
  });
  it('descarta columnas desconocidas', () => {
    const l = leerRespaldo(JSON.stringify({ app: 'AlquiLibre', version: 1, tablas: { ajustes: [{ clave: 'a', valor: 'b', 'x; DROP TABLE': 1 }] } }));
    expect(l.ok && Object.keys(l.respaldo.tablas.ajustes[0])).toEqual(['clave', 'valor']);
  });
});
