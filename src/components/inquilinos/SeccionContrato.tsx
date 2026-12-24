import { Text, View } from 'react-native';

import type { NuevoInquilino } from '../../db/tipos';
import { hoyISO } from '../../lib/format';
import type { Errores } from '../../lib/validacion';
import { espacios } from '../../ui/tokens';
import { Aparece, Campo, CampoFecha, Chips, FilaFormulario, Hoja, TituloSeccion } from '../ui';

export type FormInquilino = {
  nombre: string;
  telefono: string;
  dia_cobro: string;
  fecha_ingreso: string;
  garantia: string;
  fin_contrato: string;
};
type Plazo = '6' | '12' | '24' | 'indefinido';

/** Fecha ISO + n meses (un día antes, como en los contratos). */
function sumarMeses(iso: string, meses: number): string {
  const [a, m, d] = iso.split('-').map(Number);
  return hoyISO(new Date(a, m - 1 + meses, d - 1));
}

type Props = {
  f: FormInquilino;
  errores: Errores<NuevoInquilino>;
  set: (k: keyof FormInquilino) => (v: string) => void;
};

/** Sección «Contrato» del formulario de inquilino: fechas, plazo rápido, día de cobro y garantía. */
export function SeccionContrato({ f, errores, set }: Props) {
  function plazo(p: Plazo) {
    if (p === 'indefinido') return set('fin_contrato')('');
    set('fin_contrato')(sumarMeses(f.fecha_ingreso || hoyISO(), Number(p)));
  }

  return (
    <Aparece indice={2}>
      <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
        <TituloSeccion titulo="Contrato" />
        <FilaFormulario>
          <CampoFecha
            etiqueta="Fecha de ingreso"
            valor={f.fecha_ingreso}
            onCambiar={set('fecha_ingreso')}
            error={errores.fecha_ingreso}
          />
          <CampoFecha
            etiqueta="Fin de contrato (opcional)"
            icono="calendar-clear-outline"
            valor={f.fin_contrato}
            onCambiar={set('fin_contrato')}
            error={errores.fin_contrato}
            opcional
            ayuda={f.fin_contrato ? undefined : 'Sin fecha = indefinido'}
          />
        </FilaFormulario>
        <View className="gap-2">
          <Text className="ml-1 text-13 font-bold text-tinta">Plazo rápido</Text>
          <Chips<Plazo>
            etiqueta="Plazo del contrato"
            valor={null}
            onCambiar={plazo}
            opciones={[
              { valor: '6', texto: '6 meses' },
              { valor: '12', texto: '1 año' },
              { valor: '24', texto: '2 años' },
              { valor: 'indefinido', texto: 'Indefinido' },
            ]}
          />
        </View>
        <FilaFormulario>
          <Campo
            etiqueta="Día de cobro (1 a 31)"
            icono="calendar-number-outline"
            value={f.dia_cobro}
            onChangeText={set('dia_cobro')}
            keyboardType="number-pad"
            error={errores.dia_cobro}
            ayuda="En meses cortos se cobra el último día"
            maxLength={2}
          />
          <Campo
            etiqueta="Garantía (Bs, opcional)"
            icono="shield-checkmark-outline"
            value={f.garantia}
            onChangeText={set('garantia')}
            keyboardType="decimal-pad"
            placeholder="0"
            error={errores.garantia}
            ayuda="Es informativa: no se descuenta sola"
          />
        </FilaFormulario>
      </Hoja>
    </Aparece>
  );
}
