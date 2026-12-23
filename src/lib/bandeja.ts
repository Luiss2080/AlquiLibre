import { diaDeCobro, diasParaVencer, periodoDe } from './pagos';

/** Avisos dentro de la app (pantalla Notificaciones). Se calculan a partir de los datos. */
export type TipoAviso = 'moroso' | 'cobro' | 'vence' | 'vencido' | 'reclamo';

export interface AvisoApp {
  /** Clave estable: cambia solo si cambia el hecho (otro período, otra fecha de fin). */
  clave: string;
  tipo: TipoAviso;
  titulo: string;
  mensaje: string;
  /** Fecha AAAA-MM-DD del hecho, para ordenar y agrupar. */
  fecha: string;
  /** Inquilino o reclamo al que lleva el aviso. */
  inquilinoId?: number;
  reclamoId?: number;
}

export interface CobroAviso {
  inquilinoId: number;
  nombre: string;
  propiedad: string;
  diaCobro: number;
  finContrato: string | null;
  saldo: number;
  moroso: boolean;
  diasAtraso: number;
}

export interface ReclamoAviso {
  id: number;
  asunto: string;
  prioridad: string;
  estado: string;
  creado: string;
}

const iso = (f: Date) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Arma la bandeja de avisos, de lo más reciente a lo más antiguo. */
export function armarBandeja(cobros: CobroAviso[], reclamos: ReclamoAviso[], hoy: Date = new Date(), formatoMonto: (n: number) => string = String): AvisoApp[] {
  const periodo = periodoDe(hoy);
  const avisos: AvisoApp[] = [];
  for (const c of cobros) {
    const dia = diaDeCobro(hoy.getFullYear(), hoy.getMonth() + 1, c.diaCobro);
    const fechaCobro = iso(new Date(hoy.getFullYear(), hoy.getMonth(), dia));
    if (c.moroso) {
      avisos.push({
        clave: `moroso:${c.inquilinoId}:${periodo}`,
        tipo: 'moroso',
        titulo: `${c.nombre} tiene un pago atrasado`,
        mensaje: `${c.propiedad}: debe ${formatoMonto(c.saldo)} hace ${plural(c.diasAtraso, 'día', 'días')}.`,
        fecha: fechaCobro,
        inquilinoId: c.inquilinoId,
      });
    } else if (c.saldo > 0) {
      const faltan = dia - hoy.getDate();
      if (faltan >= 0 && faltan <= 3) {
        avisos.push({
          clave: `cobro:${c.inquilinoId}:${periodo}`,
          tipo: 'cobro',
          titulo: faltan === 0 ? `Hoy cobras a ${c.nombre}` : `Cobro de ${c.nombre} en ${plural(faltan, 'día', 'días')}`,
          mensaje: `${c.propiedad}: ${formatoMonto(c.saldo)} del mes.`,
          fecha: fechaCobro,
          inquilinoId: c.inquilinoId,
        });
      }
    }
    const dias = diasParaVencer(c.finContrato, hoy);
    if (dias !== null && dias <= 30 && c.finContrato) {
      avisos.push({
        clave: `vence:${c.inquilinoId}:${c.finContrato}`,
        tipo: dias < 0 ? 'vencido' : 'vence',
        titulo: dias < 0 ? `Contrato de ${c.nombre} vencido` : dias === 0 ? `El contrato de ${c.nombre} vence hoy` : `Contrato de ${c.nombre} por vencer`,
        mensaje: dias < 0 ? `${c.propiedad}: venció hace ${plural(-dias, 'día', 'días')}. Renuévalo o da de baja.` : `${c.propiedad}: vence en ${plural(dias, 'día', 'días')}.`,
        fecha: dias < 0 ? c.finContrato : iso(hoy),
        inquilinoId: c.inquilinoId,
      });
    }
  }
  for (const r of reclamos) {
    if (r.estado === 'resuelto') continue;
    avisos.push({
      clave: `reclamo:${r.id}:${r.estado}`,
      tipo: 'reclamo',
      titulo: r.prioridad === 'alta' ? `Reclamo urgente: ${r.asunto}` : `Reclamo ${r.estado === 'en_curso' ? 'en curso' : 'abierto'}: ${r.asunto}`,
      mensaje: r.estado === 'en_curso' ? 'Márcalo como resuelto cuando termines.' : 'Revísalo y pásalo a «En curso».',
      fecha: r.creado.slice(0, 10),
      reclamoId: r.id,
    });
  }
  return avisos.sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.clave.localeCompare(b.clave)));
}

/** Cuántos avisos faltan leer. */
export const noLeidos = (avisos: AvisoApp[], leidos: Set<string>) => avisos.filter((a) => !leidos.has(a.clave)).length;
