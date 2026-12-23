import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonContorno,
  BotonRedondo,
  Cargando,
  Chip,
  EncabezadoApp,
  ErrorCarga,
  Hoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import { datosParaResumen } from '../../src/db/pagos';
import { compartirCsv } from '../../src/lib/compartir';
import { aCSV } from '../../src/lib/csv';
import { formatearMontoCorto } from '../../src/lib/format';
import { resumenMes, ultimosPeriodos, type FilaMes } from '../../src/lib/resumen';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { periodoCorto, periodoLargo } from '../../src/ui/formato';
import { espacios } from '../../src/ui/tokens';
import { useColores } from '../../src/ui/tema';
import { volver } from '../../src/lib/navegacion';

type Datos = Awaited<ReturnType<typeof datosParaResumen>>;

export default function ResumenMensual() {
  const colores = useColores();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const puedeVer = usePermiso('verResumen');
  const periodos = ultimosPeriodos(6);
  const [indice, setIndice] = useState(0);
  const [datos, setDatos] = useState<Datos | null>(null);

  const [errorCarga, setErrorCarga] = useState(false);
  const fallo = (e: unknown) => {
    console.error(e);
    setErrorCarga(true);
  };
  const cargar = useCallback(() => {
    setErrorCarga(false);
    datosParaResumen(db).then(setDatos).catch(fallo);
  }, [db]);
  useFocusEffect(cargar);

  const filas: FilaMes[] = datos
    ? periodos.map((p) => resumenMes(p, datos.inquilinos, datos.pagos))
    : [];
  const actual = filas[indice];
  const avance =
    actual && actual.esperado > 0
      ? Math.min(100, Math.round((actual.cobrado / actual.esperado) * 100))
      : 0;
  const maximo = Math.max(1, ...filas.map((f) => Math.max(f.esperado, f.cobrado)));

  async function exportar() {
    if (!datos) return;
    try {
      const csv = aCSV(
        ['Período', 'Fecha', 'Inquilino', 'Propiedad', 'Monto'],
        datos.pagos.map((p) => [p.periodo, p.fecha, p.inquilino, p.propiedad, p.monto]),
      );
      const listo = await compartirCsv('alquilibre-pagos.csv', csv, 'Pagos de AlquiLibre');
      if (!listo)
        await dialogos.avisar({
          titulo: 'No disponible',
          mensaje: 'Este teléfono no permite compartir archivos.',
          tipo: 'aviso',
        });
    } catch (e) {
      console.error(e);
      await dialogos.avisar({
        titulo: 'No se pudo exportar',
        mensaje: 'Inténtalo de nuevo.',
        tipo: 'error',
      });
    }
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Resumen mensual"
      subtitulo="Cobrado vs. esperado"
      onAtras={() => volver(router)}
    />
  );

  if (!puedeVer) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso
          icono="lock-closed"
          titulo="Solo el dueño"
          mensaje="El resumen de ingresos lo ve el dueño de las propiedades."
        />
      </Pantalla>
    );
  }
  if (!datos || !actual)
    return (
      <Pantalla encabezado={encabezado}>
        {errorCarga ? <ErrorCarga onReintentar={cargar} /> : <Cargando />}
      </Pantalla>
    );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja acento relleno={espacios.l} style={{ gap: espacios.m }}>
          <View className="flex-row items-center justify-between">
            <View className="bg-secundario rounded-[22px]">
              <BotonRedondo
                icono="chevron-back"
                etiqueta="Mes anterior"
                onPress={() => setIndice((i) => Math.min(i + 1, periodos.length - 1))}
              />
            </View>
            <Text className="text-18 font-black text-tinta">
              {periodoLargo(periodos[indice])}
            </Text>
            <View className="bg-secundario rounded-[22px]">
              <BotonRedondo
                icono="chevron-forward"
                etiqueta="Mes siguiente"
                onPress={() => setIndice((i) => Math.max(i - 1, 0))}
              />
            </View>
          </View>
          {actual.esperado === 0 && actual.cobrado === 0 ? (
            <Aviso
              plano
              imagen={vacios.pagos}
              mensaje="Todavía no hay nada en este mes. Registra pagos para ver el resumen."
            />
          ) : (
            <>
              <Text className="text-40 font-black text-tinta tracking-[-1px]">
                {formatearMontoCorto(actual.cobrado)}
              </Text>
              <Text className="text-13 text-gris">
                de {formatearMontoCorto(actual.esperado)} esperados
              </Text>
              <View className="h-2.5 rounded-[5px] bg-linea overflow-hidden">
                <View className="h-full rounded-[5px] bg-acento" style={{ width: `${avance}%` }} />
              </View>
              <View className="flex-row flex-wrap gap-1.5">
                <Chip tono="exito" texto={`${avance}% cobrado`} />
                <Chip tono="aviso" texto={`Pendiente ${formatearMontoCorto(actual.pendiente)}`} />
                {/* HU-06: en el mes en curso aún no hay morosos del período; se cuentan al cerrar el mes. */}
                {indice === 0 ? (
                  <Chip tono="info" texto="Mes en curso" />
                ) : (
                  <Chip tono="peligro" texto={`Morosos: ${actual.morosos}`} />
                )}
              </View>
            </>
          )}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion
          titulo="Últimos 6 meses"
          subtitulo="Toca un mes para verlo"
          icono="bar-chart"
        />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l}>
          <View
            className="flex-row h-[170px] items-end gap-2"
            accessibilityLabel="Gráfico de cobrado por mes"
          >
            {[...filas].reverse().map((f) => {
              const i = filas.indexOf(f);
              const activo = i === indice;
              return (
                <Pressable
                  key={f.periodo}
                  onPress={() => setIndice(i)}
                  accessibilityRole="button"
                  accessibilityLabel={`${periodoLargo(f.periodo)}: ${formatearMontoCorto(f.cobrado)} de ${formatearMontoCorto(f.esperado)}`}
                  className="flex-1 items-center h-full justify-end"
                >
                  <View className="w-[70%] flex-1 justify-end">
                    <View
                      className="absolute bottom-0 left-0 right-0 bg-linea rounded-[8px]"
                      style={{ height: `${(f.esperado / maximo) * 100}%` }}
                    />
                    <View
                      className="w-full rounded-[8px]"
                      style={{
                        height: `${(f.cobrado / maximo) * 100}%`,
                        backgroundColor: activo ? colores.acento : colores.primario,
                      }}
                    />
                  </View>
                  <Text
                    className="mt-1.5 text-12 text-gris"
                    style={activo && { color: colores.acentoOscuro, fontWeight: '900' }}
                  >
                    {periodoCorto(f.periodo).split(' ')[0]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View className="flex-row items-center gap-1.5 mt-3 justify-center">
            <View
              className="w-2.5 h-2.5 rounded-[5px] ml-1.5"
              style={{ backgroundColor: colores.primario }}
            />
            <Text className="text-13 text-gris">Cobrado</Text>
            <View
              className="w-2.5 h-2.5 rounded-[5px] ml-1.5"
              style={{ backgroundColor: colores.linea }}
            />
            <Text className="text-13 text-gris">Esperado</Text>
          </View>
        </Hoja>
      </Aparece>

      <BotonContorno
        texto="Exportar pagos (CSV)"
        icono="download-outline"
        onPress={exportar}
        deshabilitado={datos.pagos.length === 0}
      />
    </Pantalla>
  );
}
