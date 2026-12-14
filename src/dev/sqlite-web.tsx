// Solo para previsualizar en el navegador (plataforma web): datos de ejemplo en memoria.
import type { ReactNode } from 'react';

const propiedades = [
  { id: 1, nombre: 'Depto 3B', direccion: 'Av. Sucre 120', monto_mensual: 1500, inquilino_vigente: 'Juan Pérez' },
  { id: 2, nombre: 'Cuarto 5', direccion: null, monto_mensual: 700, inquilino_vigente: 'Ana Rojas' },
  { id: 3, nombre: 'Local 1', direccion: 'Calle Bolívar', monto_mensual: 2500, inquilino_vigente: null },
];
const cobros = [
  { id: 1, nombre: 'Juan Pérez', telefono: '71234567', dia_cobro: 5, fecha_ingreso: '2026-01-01', fin_contrato: null, propiedad_id: 1, propiedad: 'Depto 3B', monto_mensual: 1500, pagado: 1500 },
  { id: 2, nombre: 'Ana Rojas', telefono: '70000000', dia_cobro: 3, fecha_ingreso: '2026-01-01', fin_contrato: '2026-11-30', propiedad_id: 2, propiedad: 'Cuarto 5', monto_mensual: 700, pagado: 0 },
];
const ultimos = [
  { id: 1, inquilino: 'María López', propiedad: 'Depto 2A', periodo: '2026-12', monto: 1500, fecha: '2026-12-08' },
  { id: 2, inquilino: 'José Rojas', propiedad: 'Cuarto 2', periodo: '2026-12', monto: 1000, fecha: '2026-12-07' },
];

const db = {
  async getAllAsync(sql: string): Promise<unknown[]> {
    if (sql.includes('FROM propiedades p')) return propiedades;
    if (sql.includes('JOIN propiedades p ON p.id = i.propiedad_id') && sql.includes('pagado')) return cobros;
    if (sql.includes('FROM pagos g') && sql.includes('LIMIT')) return ultimos;
    return [];
  },
  async getFirstAsync(sql: string): Promise<unknown> {
    if (sql.includes('SUM(monto)')) return { total: 4850 };
    return null;
  },
  async runAsync() { return { lastInsertRowId: 1, changes: 1 }; },
  async execAsync() {},
  async withTransactionAsync(fn: () => Promise<void>) { await fn(); },
};

export const useSQLiteContext = () => db;
export function SQLiteProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
