export interface Propiedad {
  id: number;
  nombre: string;
  direccion: string | null;
  monto_mensual: number;
  /** Tipo del catálogo (departamento, casa, cuarto, local, oficina, garaje). */
  tipo: string;
  /** Cambio de alquiler programado (propiedad ocupada): nuevo monto y desde qué período AAAA-MM. */
  monto_nuevo?: number | null;
  monto_desde?: string | null;
}
export type NuevoPropiedad = Omit<Propiedad, 'id' | 'monto_nuevo' | 'monto_desde'>;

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
  /** Al dar de baja: cuánto de la garantía se devolvió (null = sin registrar). */
  garantia_devuelta?: number | null;
  /** Al dar de baja: motivo si se retuvo algo. */
  garantia_nota?: string | null;
}
export type NuevoInquilino = Omit<Inquilino, 'id' | 'fecha_baja' | 'garantia_devuelta' | 'garantia_nota'>;

export interface Pago {
  id: number;
  inquilino_id: number;
  periodo: string;
  monto: number;
  fecha: string;
  recibo_nro: number | null;
  nota: string | null;
  /** efectivo, transferencia o qr. */
  metodo: string;
  /** Nombre de quien lo registró (dueño o encargado). */
  registrado_por: string | null;
}
export type NuevoPago = Omit<Pago, 'id'>;
