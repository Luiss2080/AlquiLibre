import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { formatearMonto } from '../../lib/format';
import { periodoDe } from '../../lib/pagos';
import { periodoLargo } from '../../ui/formato';
import { espacios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { Aparece, Chips, Hoja, TituloSeccion } from '../ui';

/** «2026-12» más n meses → «2027-01». Si el texto no es un período, parte del mes actual. */
const moverPeriodo = (p: string, n: number) => {
  const [a, m] = /^\d{4}-\d{2}$/.test(p)
    ? p.split('-').map(Number)
    : [new Date().getFullYear(), new Date().getMonth() + 1];
  return periodoDe(new Date(a, m - 1 + n, 1));
};

const desplazar = (meses: number) => {
  const h = new Date();
  return periodoDe(new Date(h.getFullYear(), h.getMonth() + meses, 1));
};

type Props = {
  periodo: string;
  setPeriodo: (p: string) => void;
  error?: string;
  saldo: number | null;
};

/** Sección «Período» al cobrar: atajos, flechas de mes y saldo pendiente del período. */
export function SeccionPeriodo({ periodo, setPeriodo, error, saldo }: Props) {
  const colores = useColores();
  return (
    <Aparece indice={1}>
      <Hoja acento relleno={espacios.l} style={{ gap: espacios.l }}>
        <TituloSeccion
          titulo="Período"
          subtitulo={/^\d{4}-\d{2}$/.test(periodo) ? periodoLargo(periodo) : 'Formato AAAA-MM'}
        />
        <Chips
          etiqueta="Período"
          valor={periodo}
          onCambiar={setPeriodo}
          opciones={[
            { valor: desplazar(-1), texto: 'Mes pasado' },
            { valor: desplazar(0), texto: 'Este mes' },
            { valor: desplazar(1), texto: 'Adelantado' },
          ]}
        />
        <View className="flex-row items-center justify-between rounded-pildora border-[1.5px] border-linea bg-fondo p-1.5">
          <Pressable
            onPress={() => setPeriodo(moverPeriodo(periodo, -1))}
            accessibilityRole="button"
            accessibilityLabel="Mes anterior"
            className="h-10 w-10 items-center justify-center rounded-full bg-azul-claro"
          >
            <Ionicons name="chevron-back" size={20} color={colores.secundario} />
          </Pressable>
          <Text className="text-15 font-extrabold text-tinta">
            {/^\d{4}-\d{2}$/.test(periodo) ? periodoLargo(periodo) : periodo}
          </Text>
          <Pressable
            onPress={() => setPeriodo(moverPeriodo(periodo, 1))}
            accessibilityRole="button"
            accessibilityLabel="Mes siguiente"
            className="h-10 w-10 items-center justify-center rounded-full bg-azul-claro"
          >
            <Ionicons name="chevron-forward" size={20} color={colores.secundario} />
          </Pressable>
        </View>
        {error ? <Text className="ml-3 text-12.5 font-semibold text-peligro">{error}</Text> : null}
        <View className="flex-row items-center justify-between rounded-boton bg-fondo p-3">
          <Text className="text-14 text-gris">Saldo del período</Text>
          <Text
            className={`text-lg font-black ${saldo === 0 ? 'text-acento-oscuro' : 'text-tinta'}`}
          >
            {saldo === null ? '—' : saldo === 0 ? 'Completo' : formatearMonto(saldo)}
          </Text>
        </View>
      </Hoja>
    </Aparece>
  );
}
