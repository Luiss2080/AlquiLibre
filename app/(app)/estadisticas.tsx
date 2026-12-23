import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  Chips,
  Contador,
  EncabezadoApp,
  ErrorCarga,
  Esqueleto,
  GraficoBarras,
  GraficoDona,
  Grilla,
  Hoja,
  IconoMarca,
  Pantalla,
  TituloSeccion,
} from '../../src/components/ui';
import { datosParaResumen, estadisticas, pagosPorMetodo, type Estadisticas } from '../../src/db/pagos';
import { metodoDe } from '../../src/lib/catalogo';
import { formatearMontoCorto } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { resumenMes, ultimosPeriodos, type FilaMes } from '../../src/lib/resumen';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { periodoCorto } from '../../src/ui/formato';
import { colores, espacios } from '../../src/ui/tokens';
import { useColores } from '../../src/ui/tema';

type Rango = '3' | '6' | '12';
const COLOR_METODO: Record<string, string> = { efectivo: colores.acento, transferencia: colores.secundario, qr: colores.primario };

/** Monto abreviado para las etiquetas de las barras: 12.500 → «12,5 mil». */
const corto = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.', ',')} mil` : String(Math.round(n)));

export default function EstadisticasPantalla() {
  const colores = useColores();
  const db = useSQLiteContext();
  const router = useRouter();
  const puedeVer = usePermiso('verResumen');
  const [rango, setRango] = useState<Rango>('6');
  const [filas, setFilas] = useState<FilaMes[] | null>(null);
  const [stats, setStats] = useState<Estadisticas | null>(null);
  const [metodos, setMetodos] = useState<{ metodo: string; total: number; cantidad: number }[]>([]);
  const [refrescando, setRefrescando] = useState(false);

  const [errorCarga, setErrorCarga] = useState(false);
  const cargar = useCallback(async () => {
    setErrorCarga(false);
    try {
      const periodos = ultimosPeriodos(Number(rango)).reverse();
      const [d, s, m] = await Promise.all([datosParaResumen(db), estadisticas(db), pagosPorMetodo(db, periodos[0])]);
      setFilas(periodos.map((p) => resumenMes(p, d.inquilinos, d.pagos)));
      setStats(s);
      setMetodos(m);
    } catch (e) {
      console.error(e);
      setErrorCarga(true);
    }
  }, [db, rango]);
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const encabezado = <EncabezadoApp titulo="Estadísticas" subtitulo="Ocupación, cobranza y morosidad" onAtras={() => volver(router)} />;
  if (!puedeVer) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso icono="lock-closed" titulo="Solo el dueño" mensaje="Las estadísticas de ingresos las ve el dueño de las propiedades." />
      </Pantalla>
    );
  }

  const cobrado = (filas ?? []).reduce((t, f) => t + f.cobrado, 0);
  const esperado = (filas ?? []).reduce((t, f) => t + f.esperado, 0);
  const pendiente = (filas ?? []).reduce((t, f) => t + f.pendiente, 0);
  const tasa = esperado > 0 ? Math.round((cobrado / esperado) * 100) : 0;
  const promedio = filas && filas.length ? cobrado / filas.length : 0;
  const ocupadas = stats?.ocupadas ?? 0;
  const libres = Math.max(0, (stats?.propiedades ?? 0) - ocupadas);
  const sinDatos = filas !== null && esperado === 0 && cobrado === 0;

  return (
    <Pantalla
      encabezado={encabezado}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={colores.secundario}
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<Rango>
            etiqueta="Período"
            valor={rango}
            onCambiar={setRango}
            opciones={[
              { valor: '3', texto: '3 meses' },
              { valor: '6', texto: '6 meses' },
              { valor: '12', texto: '12 meses' },
            ]}
          />
        </Hoja>
      </Aparece>

      {errorCarga ? (
        <ErrorCarga onReintentar={cargar} />
      ) : filas === null ? (
        <Hoja style={{ gap: espacios.m }}>
          <Esqueleto alto={28} ancho="50%" />
          <Esqueleto alto={160} radio={16} />
        </Hoja>
      ) : sinDatos ? (
        <Aviso imagen={vacios.pagos} titulo="Aún no hay datos" mensaje="Cuando tengas inquilinos y pagos, aquí verás tus gráficos." />
      ) : (
        <>
          <Aparece indice={1}>
            <Grilla columnas={3} separacion={espacios.m}>
              {(
                [
                  ['wallet', 'Cobrado', cobrado, formatearMontoCorto, 'acento'],
                  ['time', 'Pendiente', pendiente, formatearMontoCorto, 'aviso'],
                  ['trending-up', 'Promedio por mes', promedio, formatearMontoCorto, 'marca'],
                ] as const
              ).map(([icono, texto, valor, formato, variante]) => (
                <Hoja key={texto} relleno={espacios.l} style={{ flexDirection: 'row', alignItems: 'center', gap: espacios.m }}>
                  <IconoMarca icono={icono} tamano={42} variante={variante} />
                  <View className="flex-1">
                    <Text className="text-13 text-gris">{texto}</Text>
                    <Contador valor={valor} formato={formato} className="text-22 font-black text-tinta" />
                  </View>
                </Hoja>
              ))}
            </Grilla>
          </Aparece>

          <Aparece indice={2}>
            <TituloSeccion titulo="Cobrado y pendiente" subtitulo={`Cobranza del ${tasa}% en el período`} icono="bar-chart" />
          </Aparece>
          <Aparece indice={3}>
            <Hoja relleno={espacios.l}>
              <GraficoBarras
                datos={filas.map((f) => ({ etiqueta: periodoCorto(f.periodo).split(' ')[0], valores: [f.cobrado, f.pendiente] }))}
                colores={[colores.acento, '#FBBF24']}
                leyenda={['Cobrado', 'Pendiente']}
                formato={corto}
              />
            </Hoja>
          </Aparece>

          <Grilla columnas={2}>
            <View style={{ gap: espacios.m }}>
              <Aparece indice={4}>
                <TituloSeccion titulo="Ocupación" subtitulo={`${ocupadas} de ${stats?.propiedades ?? 0} propiedades`} />
              </Aparece>
              <Aparece indice={5}>
                <Hoja relleno={espacios.l}>
                  <GraficoDona
                    centro={stats && stats.propiedades ? `${Math.round((ocupadas / stats.propiedades) * 100)}%` : '0%'}
                    subcentro="ocupado"
                    porciones={[
                      { etiqueta: 'Ocupadas', valor: ocupadas, color: colores.secundario },
                      { etiqueta: 'Libres', valor: libres, color: '#BAE6FD' },
                    ]}
                  />
                </Hoja>
              </Aparece>
            </View>
            <View style={{ gap: espacios.m }}>
              <Aparece indice={6}>
                <TituloSeccion titulo="Métodos de pago" subtitulo="Cantidad de pagos en el período" />
              </Aparece>
              <Aparece indice={7}>
                <Hoja relleno={espacios.l}>
                  <GraficoDona
                    centro={String(metodos.reduce((t, m) => t + m.cantidad, 0))}
                    subcentro="pagos"
                    porciones={metodos.map((m) => ({ etiqueta: metodoDe(m.metodo).texto, valor: m.cantidad, color: COLOR_METODO[m.metodo] ?? colores.gris }))}
                  />
                </Hoja>
              </Aparece>
            </View>
          </Grilla>

          <Aparece indice={8}>
            <TituloSeccion titulo="Morosidad" subtitulo="Inquilinos que cerraron el mes con saldo" icono="alert-circle" />
          </Aparece>
          <Aparece indice={9}>
            <Hoja relleno={espacios.l}>
              <GraficoBarras
                datos={filas.map((f) => ({ etiqueta: periodoCorto(f.periodo).split(' ')[0], valores: [f.morosos] }))}
                colores={[colores.peligro]}
                alto={130}
              />
              <Text className="mt-3 text-center text-nota text-gris">El mes en curso no cuenta como moroso hasta que termina.</Text>
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
