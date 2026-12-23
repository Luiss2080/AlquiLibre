import { aplicarPlantilla, avisosDe, enlaceWhatsApp } from '../avisos';

const base = { id: 1, nombre: 'Juan', propiedad: 'Depto 3B', diaCobro: 5, finContrato: null };
const hoy = new Date(2026, 11, 13, 10, 0); // 13/12/2026

describe('avisos de cobro', () => {
  it('programa el próximo día de cobro y los meses siguientes', () => {
    const a = avisosDe(base, hoy, 3);
    expect(a.map((x) => x.fecha.getMonth())).toEqual([0, 1]); // el 5/dic ya pasó
    expect(a[0].fecha.getDate()).toBe(5);
    expect(a[0].titulo).toBe('Hoy toca cobrar');
  });
  it('día 31 en febrero cae el 28', () => {
    const a = avisosDe({ ...base, diaCobro: 31 }, hoy, 3);
    const feb = a.find((x) => x.fecha.getMonth() === 1)!;
    expect(feb.fecha.getDate()).toBe(28);
  });
});

describe('avisos de vencimiento (RN-07)', () => {
  it('sin fin de contrato no hay aviso (contrato indefinido)', () => {
    expect(avisosDe(base, hoy).filter((x) => x.clave.startsWith('venc'))).toEqual([]);
  });
  it('programa 30 y 7 días antes (HU-05)', () => {
    const a = avisosDe({ ...base, finContrato: '2027-01-31' }, hoy).filter((x) => x.clave.startsWith('venc'));
    expect(a).toHaveLength(2);
    expect(a[0].fecha.getMonth()).toBe(0);
    expect(a[0].fecha.getDate()).toBe(1); // 31/01 - 30 días
    expect(a[1].fecha.getDate()).toBe(24); // 31/01 - 7 días
    expect(a[0].cuerpo).toContain('Juan');
    expect(a[0].cuerpo).toContain('31/01/2027');
  });
  it('omite avisos que ya pasaron', () => {
    const a = avisosDe({ ...base, finContrato: '2026-12-20' }, hoy).filter((x) => x.clave.startsWith('venc'));
    expect(a).toEqual([]); // 20/12 - 30 y 20/12 - 7 = 13/12 9:00 ya pasó
  });
});

describe('aplicarPlantilla', () => {
  it('reemplaza los campos', () => {
    expect(aplicarPlantilla('Hola {nombre}, {propiedad}: {saldo} {nombre}', { nombre: 'Ana', propiedad: 'C5', saldo: 'Bs 10' })).toBe('Hola Ana, C5: Bs 10 Ana');
  });
});

describe('enlaceWhatsApp', () => {
  it('antepone 591 a los celulares bolivianos de 8 dígitos', () => {
    expect(enlaceWhatsApp('7001 1223', 'Hola')).toBe('https://wa.me/59170011223?text=Hola');
  });
  it('respeta números con código de país y codifica el texto', () => {
    expect(enlaceWhatsApp('+54 9 11 2345 6789', 'Saldo: Bs 500')).toBe('https://wa.me/5491123456789?text=Saldo%3A%20Bs%20500');
  });
});
