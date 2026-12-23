import { diaDeCobro } from './pagos';

export const HORA_AVISO = 9;

export interface InquilinoAviso {
  id: number;
  nombre: string;
  propiedad: string;
  diaCobro: number;
  finContrato: string | null;
}

export interface Aviso {
  clave: string;
  fecha: Date;
  titulo: string;
  cuerpo: string;
}

const aFecha = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d, HORA_AVISO, 0, 0);
};

/** Avisos futuros de un inquilino: cobro de los próximos meses (RN-04) y vencimiento a 30 y 7 días (RN-07). */
export function avisosDe(i: InquilinoAviso, hoy: Date = new Date(), mesesCobro = 3): Aviso[] {
  const avisos: Aviso[] = [];

  for (let k = 0; k < mesesCobro; k++) {
    const base = new Date(hoy.getFullYear(), hoy.getMonth() + k, 1);
    const dia = diaDeCobro(base.getFullYear(), base.getMonth() + 1, i.diaCobro);
    const fecha = new Date(base.getFullYear(), base.getMonth(), dia, HORA_AVISO, 0, 0);
    if (fecha.getTime() > hoy.getTime()) {
      avisos.push({
        clave: `cobro-${i.id}-${base.getFullYear()}-${base.getMonth() + 1}`,
        fecha,
        titulo: 'Hoy toca cobrar',
        cuerpo: `${i.nombre} · ${i.propiedad}`,
      });
    }
  }

  if (i.finContrato) {
    const fin = aFecha(i.finContrato);
    for (const dias of [30, 7]) {
      const fecha = new Date(fin.getFullYear(), fin.getMonth(), fin.getDate() - dias, HORA_AVISO, 0, 0);
      if (fecha.getTime() > hoy.getTime()) {
        avisos.push({
          clave: `venc-${i.id}-${dias}`,
          fecha,
          titulo: `Contrato por vencer en ${dias} días`,
          cuerpo: `${i.nombre} · ${i.propiedad} · vence el ${i.finContrato.split('-').reverse().join('/')}`,
        });
      }
    }
  }
  return avisos.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
}

export const PLANTILLA_POR_DEFECTO =
  'Hola {nombre}, te recuerdo el alquiler de {propiedad}. Saldo pendiente: {saldo}. Gracias.';

/** Reemplaza {nombre}, {propiedad} y {saldo} en la plantilla de mensaje. */
export function aplicarPlantilla(plantilla: string, datos: { nombre: string; propiedad: string; saldo: string }): string {
  return plantilla
    .replace(/\{nombre\}/g, datos.nombre)
    .replace(/\{propiedad\}/g, datos.propiedad)
    .replace(/\{saldo\}/g, datos.saldo);
}

/** Enlace de WhatsApp; a los celulares bolivianos de 8 dígitos se les antepone el 591. */
export function enlaceWhatsApp(telefono: string, texto: string): string {
  const digitos = telefono.replace(/\D/g, '');
  const numero = digitos.length === 8 ? `591${digitos}` : digitos;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
