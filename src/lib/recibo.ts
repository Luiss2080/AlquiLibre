import { NOMBRE } from '../theme';
import { formatearMonto } from './format';

/** RN-05: el siguiente número es el máximo existente + 1; nunca se reutiliza. */
export function siguienteNumeroRecibo(maximo: number | null): number {
  return (maximo ?? 0) + 1;
}

export function formatearNumeroRecibo(n: number): string {
  return `N.º ${String(n).padStart(6, '0')}`;
}

export function fechaLegible(iso: string): string {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

export interface DatosRecibo {
  numero: number;
  fecha: string;
  inquilino: string;
  propiedad: string;
  periodo: string;
  monto: number;
  saldoPendiente: number;
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escaparHtml = (t: string) => t.replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** HTML del recibo para expo-print. Depende solo de los datos del pago: reimprimirlo da el mismo resultado. */
export function htmlRecibo(d: DatosRecibo): string {
  const fila = (k: string, v: string) =>
    `<tr><td class="k">${k}</td><td class="v">${escaparHtml(v)}</td></tr>`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><style>
body{font-family:Arial,Helvetica,sans-serif;color:#0f172a;padding:32px}
.cab{background:#1e3a8a;color:#fff;padding:20px;border-radius:12px;display:flex;justify-content:space-between}
h1{margin:0;font-size:22px}.num{font-size:18px;font-weight:700}
table{width:100%;border-collapse:collapse;margin-top:24px}
td{padding:12px 8px;border-bottom:1px solid #e2e8f0}.k{color:#64748b;width:40%}.v{font-weight:600}
.total{margin-top:24px;font-size:28px;font-weight:800;text-align:right;color:#1e3a8a}
.pie{margin-top:40px;color:#64748b;font-size:12px;text-align:center}
</style></head><body>
<div class="cab"><h1>${escaparHtml(NOMBRE)} · Recibo de alquiler</h1><div class="num">${formatearNumeroRecibo(d.numero)}</div></div>
<table>
${fila('Fecha', fechaLegible(d.fecha))}
${fila('Recibí de', d.inquilino)}
${fila('Propiedad', d.propiedad)}
${fila('Período', d.periodo)}
${fila('Saldo pendiente del período', formatearMonto(d.saldoPendiente))}
</table>
<div class="total">${escaparHtml(formatearMonto(d.monto))}</div>
<div class="pie">Documento generado con ${escaparHtml(NOMBRE)}</div>
</body></html>`;
}

export function mensajeWhatsApp(d: DatosRecibo): string {
  return `Hola ${d.inquilino}, te envío el recibo ${formatearNumeroRecibo(d.numero)} por ${formatearMonto(d.monto)} (${d.propiedad}, ${d.periodo}). Gracias.`;
}
