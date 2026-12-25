import { escaparHtml, formatearNumeroRecibo, htmlRecibo, siguienteNumeroRecibo, type DatosRecibo } from '../recibo';

const datos: DatosRecibo = {
  numero: 7,
  fecha: '2026-12-08',
  inquilino: 'Juan <Pérez> & Hijos',
  propiedad: 'Depto 3B',
  periodo: '2026-12',
  monto: 1500,
  saldoPendiente: 0,
};

describe('numeración (RN-05)', () => {
  it('empieza en 1 y suma 1 al máximo', () => {
    expect(siguienteNumeroRecibo(null)).toBe(1);
    expect(siguienteNumeroRecibo(0)).toBe(1);
    expect(siguienteNumeroRecibo(41)).toBe(42);
  });
  it('dos recibos seguidos son consecutivos', () => {
    const a = siguienteNumeroRecibo(10);
    const b = siguienteNumeroRecibo(a);
    expect([a, b]).toEqual([11, 12]);
  });
  it('formatea con ceros', () => {
    expect(formatearNumeroRecibo(7)).toBe('N.º 000007');
  });
});

describe('htmlRecibo', () => {
  it('incluye número, fecha, inquilino, propiedad, período y monto (HU-04)', () => {
    const h = htmlRecibo(datos);
    expect(h).toContain('N.º 000007');
    expect(h).toContain('08/12/2026');
    expect(h).toContain('Depto 3B');
    expect(h).toContain('2026-12');
    expect(h).toContain('Bs 1.500,00');
  });
  it('escapa texto del usuario', () => {
    const h = htmlRecibo(datos);
    expect(h).not.toContain('<Pérez>');
    expect(h).toContain('Juan &lt;Pérez&gt; &amp; Hijos');
    expect(escaparHtml('"a"')).toBe('&quot;a&quot;');
  });
  it('la reimpresión es idéntica', () => {
    expect(htmlRecibo(datos)).toBe(htmlRecibo({ ...datos }));
  });
});

describe('htmlRecibo con datos del dueño y forma de pago', () => {
  const base: DatosRecibo = { numero: 7, fecha: '2026-12-05', inquilino: 'Carla Vaca', propiedad: 'Depto 3B', periodo: '2026-12', monto: 2800, saldoPendiente: 0, metodo: 'qr', nota: 'Pagó <todo>' };
  it('muestra propietario, CI, método y nota escapada', () => {
    const h = htmlRecibo(base, { nombre: 'Rosa Méndez', ci: '4567890 SC', telefono: '70012345' });
    expect(h).toContain('Rosa Méndez');
    expect(h).toContain('CI 4567890 SC');
    expect(h).toContain('QR');
    expect(h).toContain('Pagó &lt;todo&gt;');
  });
  it('sin dueño ni nota no deja huecos', () => {
    const h = htmlRecibo({ ...base, nota: null, metodo: undefined });
    expect(h).not.toContain('Propietario');
    expect(h).toContain('Efectivo');
    expect(h).not.toContain('>Nota<');
  });
});
