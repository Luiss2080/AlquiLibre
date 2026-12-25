import { armarBandeja, noLeidos, type CobroAviso } from '../bandeja';

const hoy = new Date(2026, 11, 20); // 20 de diciembre de 2026
const base: CobroAviso = { inquilinoId: 1, nombre: 'Carla', propiedad: 'Depto 3B', diaCobro: 5, finContrato: null, saldo: 0, moroso: false, diasAtraso: 0 };

describe('armarBandeja', () => {
  it('avisa del moroso con clave por período', () => {
    const a = armarBandeja([{ ...base, saldo: 500, moroso: true, diasAtraso: 15 }], [], hoy);
    expect(a).toHaveLength(1);
    expect(a[0].clave).toBe('moroso:1:2026-12');
    expect(a[0].mensaje).toContain('15 días');
  });
  it('avisa del cobro de los próximos 3 días, no de los lejanos', () => {
    const cerca = armarBandeja([{ ...base, diaCobro: 22, saldo: 500 }], [], hoy);
    expect(cerca[0].tipo).toBe('cobro');
    expect(cerca[0].titulo).toBe('Cobro de Carla en 2 días');
    expect(armarBandeja([{ ...base, diaCobro: 28, saldo: 500 }], [], hoy)).toHaveLength(0);
  });
  it('contratos por vencer (30 días) y vencidos', () => {
    expect(armarBandeja([{ ...base, finContrato: '2027-01-10' }], [], hoy)[0].tipo).toBe('vence');
    expect(armarBandeja([{ ...base, finContrato: '2026-12-01' }], [], hoy)[0].tipo).toBe('vencido');
    expect(armarBandeja([{ ...base, finContrato: '2027-03-01' }], [], hoy)).toHaveLength(0);
  });
  it('los reclamos resueltos no avisan', () => {
    const a = armarBandeja([], [
      { id: 1, asunto: 'Ducha', prioridad: 'alta', estado: 'abierto', creado: '2026-12-19 10:00' },
      { id: 2, asunto: 'Pintura', prioridad: 'baja', estado: 'resuelto', creado: '2026-12-18 10:00' },
    ], hoy);
    expect(a).toHaveLength(1);
    expect(a[0].titulo).toBe('Reclamo urgente: Ducha');
  });
  it('cuenta los no leídos', () => {
    const a = armarBandeja([{ ...base, saldo: 1, moroso: true, diasAtraso: 1 }, { ...base, inquilinoId: 2, saldo: 1, moroso: true, diasAtraso: 2 }], [], hoy);
    expect(noLeidos(a, new Set(['moroso:1:2026-12']))).toBe(1);
  });
});
