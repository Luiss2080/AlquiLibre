export interface Propiedad {
  id: number;
  nombre: string;
  direccion: string | null;
  monto_mensual: number;
}
export type NuevoPropiedad = Omit<Propiedad, 'id'>;

export interface Inquilino {
  id: number;
  propiedad_id: number | null;
  nombre: string;
  telefono: string | null;
  dia_cobro: number;
  fecha_ingreso: string | null;
  garantia: number;
  fin_contrato: string | null;
  fecha_baja: string | null;
}
export type NuevoInquilino = Omit<Inquilino, 'id' | 'fecha_baja'>;

export interface Pago {
  id: number;
  inquilino_id: number;
  periodo: string;
  monto: number;
  fecha: string;
  recibo_nro: number | null;
}
export type NuevoPago = Omit<Pago, 'id'>;
