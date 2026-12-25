import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import type { Cobro, Estadisticas, listarUltimosPagos } from '../../db/pagos';
import { diasParaVencer } from '../../lib/pagos';
import { periodoCorto } from '../../ui/formato';
import { tipos, vacios } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import {
  Aparece,
  Aviso,
  Chip,
  Contador,
  Grilla,
  Hoja,
  IconoMarca,
  OpcionHoja,
  Separador,
  TituloSeccion,
} from '../ui';

export type UltimoPago = Awaited<ReturnType<typeof listarUltimosPagos>>[number];

function textoVencimiento(dias: number) {
  if (dias < 0) return `Venció hace ${-dias} ${dias === -1 ? 'día' : 'días'}`;
  if (dias === 0) return 'Vence hoy';
  return `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}`;
}

type Props = {
  stats: Estadisticas;
  morosos: number;
  avance: number;
  verResumen: boolean;
  vencimientos: Cobro[];
  ultimos: UltimoPago[];
  monto: (n: number) => string;
};

/** Actividad del mes, próximos vencimientos y últimos pagos del inicio. */
export function PanelesInicio({
  stats,
  morosos,
  avance,
  verResumen,
  vencimientos,
  ultimos,
  monto,
}: Props) {
  const router = useRouter();
  const ahora = new Date();
  return (
    <>
      <Aparece indice={2}>
        <TituloSeccion
          titulo="Tu actividad"
          subtitulo="Cómo vas este mes"
          icono="pulse"
          accion={verResumen ? 'Ver gráficos' : `Cobrado ${avance}%`}
          onAccion={verResumen ? () => router.push('/estadisticas') : undefined}
        />
      </Aparece>
      <Aparece indice={3}>
        <Hoja acento relleno={espacios.l}>
          <View className="flex-row flex-wrap">
            {(
              [
                ['receipt', stats.pagosDelMes, 'pagos este mes', 'acento'],
                ['document-text', stats.recibosEmitidos, 'recibos emitidos', 'oscuro'],
                ['business', stats.ocupadas, `de ${stats.propiedades} ocupadas`, 'oscuro'],
                ['alert-circle', morosos, 'morosos', 'acento'],
              ] as const
            ).map(([icono, valor, etiqueta, variante], i) => (
              <View
                key={etiqueta}
                className={`w-[50%] flex-row items-center gap-3 py-3 ${i < 2 ? 'border-b border-b-linea' : ''}`}
              >
                <IconoMarca icono={icono} tamano={46} variante={variante} />
                <View>
                  <Contador valor={valor} className="text-22 font-black text-tinta" />
                  <Text className="text-13.5 text-gris">{etiqueta}</Text>
                </View>
              </View>
            ))}
          </View>
        </Hoja>
      </Aparece>

      <Grilla columnas={2}>
        <View className="gap-4">
          <Aparece indice={4}>
            <TituloSeccion
              titulo="Próximos vencimientos"
              accion={morosos > 0 ? 'Ver morosos' : undefined}
              onAccion={() => router.push('/morosos')}
            />
          </Aparece>
          <Aparece indice={5}>
            <Hoja relleno={espacios.m}>
              {vencimientos.length === 0 ? (
                <OpcionHoja
                  icono="calendar-outline"
                  texto="Sin vencimientos cercanos"
                  detalle="Ningún contrato vence en los próximos 30 días"
                  variante="acento"
                />
              ) : (
                vencimientos.map((c, i) => {
                  const dias = diasParaVencer(c.finContrato, ahora) ?? 0;
                  return (
                    <View key={c.inquilinoId}>
                      {i > 0 ? <Separador /> : null}
                      <OpcionHoja
                        icono="calendar"
                        imagen={tipos[c.tipo]}
                        texto={`${c.propiedad} · ${c.nombre}`}
                        detalle={textoVencimiento(dias)}
                        onPress={() =>
                          router.push({
                            pathname: '/inquilino/[id]',
                            params: { id: c.inquilinoId },
                          })
                        }
                        derecha={
                          <Chip
                            tono={dias < 0 ? 'peligro' : 'aviso'}
                            texto={dias < 0 ? 'Vencido' : 'Por vencer'}
                          />
                        }
                      />
                    </View>
                  );
                })
              )}
            </Hoja>
          </Aparece>
        </View>
        <View className="gap-4">
          <Aparece indice={6}>
            <TituloSeccion
              titulo="Últimos pagos"
              accion="Ver recibos"
              onAccion={() => router.push('/recibos')}
            />
          </Aparece>
          <Aparece indice={7}>
            <Hoja relleno={espacios.m}>
              {ultimos.length === 0 ? (
                <Aviso
                  plano
                  imagen={vacios.pagos}
                  mensaje="Todavía no hay pagos. Registra el primero con «Cobrar»."
                />
              ) : (
                ultimos.map((g, i) => (
                  <View key={g.id}>
                    {i > 0 ? <Separador /> : null}
                    <OpcionHoja
                      icono="receipt"
                      texto={g.inquilino}
                      detalle={`${g.propiedad ?? '—'} · ${periodoCorto(g.periodo)}`}
                      onPress={() =>
                        router.push({ pathname: '/recibo/[id]', params: { id: g.id } })
                      }
                      derecha={
                        <Text className="text-15 font-extrabold text-tinta">{monto(g.monto)}</Text>
                      }
                    />
                  </View>
                ))
              )}
            </Hoja>
          </Aparece>
        </View>
      </Grilla>
    </>
  );
}
