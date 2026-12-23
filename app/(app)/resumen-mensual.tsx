import { File, Paths } from 'expo-file-system';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonRedondo, Cargando, Chip, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { datosParaResumen } from '../../src/db/pagos';
import { aCSV } from '../../src/lib/csv';
import { formatearMontoCorto } from '../../src/lib/format';
import { resumenMes, ultimosPeriodos, type FilaMes } from '../../src/lib/resumen';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { periodoCorto, periodoLargo } from '../../src/ui/formato';
import { colores, espacios } from '../../src/ui/tokens';
import { volver } from '../../src/lib/navegacion';

type Datos = Awaited<ReturnType<typeof datosParaResumen>>;

/** En el navegador no hay hoja de compartir: se descarga el archivo. */
function descargarEnWeb(nombre: string, contenido: string) {
  const blob = new Blob([`\uFEFF${contenido}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ResumenMensual() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const puedeVer = usePermiso('verResumen');
  const periodos = ultimosPeriodos(6);
  const [indice, setIndice] = useState(0);
  const [datos, setDatos] = useState<Datos | null>(null);

  useFocusEffect(
    useCallback(() => {
      datosParaResumen(db).then(setDatos);
    }, [db]),
  );

  const filas: FilaMes[] = datos ? periodos.map((p) => resumenMes(p, datos.inquilinos, datos.pagos)) : [];
  const actual = filas[indice];
  const avance = actual && actual.esperado > 0 ? Math.min(100, Math.round((actual.cobrado / actual.esperado) * 100)) : 0;
  const maximo = Math.max(1, ...filas.map((f) => Math.max(f.esperado, f.cobrado)));

  async function exportar() {
    if (!datos) return;
    try {
      const csv = aCSV(
        ['Período', 'Fecha', 'Inquilino', 'Propiedad', 'Monto'],
        datos.pagos.map((p) => [p.periodo, p.fecha, p.inquilino, p.propiedad, p.monto]),
      );
      if (Platform.OS === 'web') {
        descargarEnWeb('alquilibre-pagos.csv', csv);
        return;
      }
      const archivo = new File(Paths.cache, 'alquilibre-pagos.csv');
      if (archivo.exists) archivo.delete();
      archivo.create();
      archivo.write(csv);
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(archivo.uri, { mimeType: 'text/csv', dialogTitle: 'Pagos de AlquiLibre' });
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  const encabezado = <EncabezadoApp titulo="Resumen mensual" subtitulo="Cobrado vs. esperado" onAtras={() => volver(router)} />;

  if (!puedeVer) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso icono="lock-closed" titulo="Solo el dueño" mensaje="El resumen de ingresos lo ve el dueño de las propiedades." />
      </Pantalla>
    );
  }
  if (!datos || !actual) return <Pantalla encabezado={encabezado}><Cargando /></Pantalla>;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja acento relleno={espacios.l} style={{ gap: espacios.m }}>
          <View style={estilos.navegacion}>
            <View style={estilos.flecha}>
              <BotonRedondo icono="chevron-back" etiqueta="Mes anterior" onPress={() => setIndice((i) => Math.min(i + 1, periodos.length - 1))} />
            </View>
            <Text style={estilos.mes}>{periodoLargo(periodos[indice])}</Text>
            <View style={estilos.flecha}>
              <BotonRedondo icono="chevron-forward" etiqueta="Mes siguiente" onPress={() => setIndice((i) => Math.max(i - 1, 0))} />
            </View>
          </View>
          {actual.esperado === 0 && actual.cobrado === 0 ? (
            <Aviso plano imagen={vacios.pagos} mensaje="Todavía no hay nada en este mes. Registra pagos para ver el resumen." />
          ) : (
            <>
              <Text style={estilos.monto}>{formatearMontoCorto(actual.cobrado)}</Text>
              <Text style={estilos.gris}>de {formatearMontoCorto(actual.esperado)} esperados</Text>
              <View style={estilos.barraFondo}>
                <View style={[estilos.barraRelleno, { width: `${avance}%` }]} />
              </View>
              <View style={estilos.chips}>
                <Chip tono="exito" texto={`${avance}% cobrado`} />
                <Chip tono="aviso" texto={`Pendiente ${formatearMontoCorto(actual.pendiente)}`} />
                {/* HU-06: en el mes en curso aún no hay morosos del período; se cuentan al cerrar el mes. */}
                {indice === 0 ? <Chip tono="info" texto="Mes en curso" /> : <Chip tono="peligro" texto={`Morosos: ${actual.morosos}`} />}
              </View>
            </>
          )}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion titulo="Últimos 6 meses" subtitulo="Toca un mes para verlo" icono="bar-chart" />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l}>
          <View style={estilos.grafico} accessibilityLabel="Gráfico de cobrado por mes">
            {[...filas].reverse().map((f) => {
              const i = filas.indexOf(f);
              const activo = i === indice;
              return (
                <Pressable key={f.periodo} onPress={() => setIndice(i)} accessibilityRole="button" accessibilityLabel={`${periodoLargo(f.periodo)}: ${formatearMontoCorto(f.cobrado)} de ${formatearMontoCorto(f.esperado)}`} style={estilos.columna}>
                  <View style={estilos.pista}>
                    <View style={[estilos.esperado, { height: `${(f.esperado / maximo) * 100}%` }]} />
                    <View style={[estilos.cobrado, { height: `${(f.cobrado / maximo) * 100}%`, backgroundColor: activo ? colores.acento : colores.primario }]} />
                  </View>
                  <Text style={[estilos.etiquetaMes, activo && { color: colores.acentoOscuro, fontWeight: '900' }]}>{periodoCorto(f.periodo).split(' ')[0]}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={estilos.leyenda}>
            <View style={[estilos.punto, { backgroundColor: colores.primario }]} />
            <Text style={estilos.gris}>Cobrado</Text>
            <View style={[estilos.punto, { backgroundColor: colores.linea }]} />
            <Text style={estilos.gris}>Esperado</Text>
          </View>
        </Hoja>
      </Aparece>

      <BotonContorno texto="Exportar pagos (CSV)" icono="download-outline" onPress={exportar} deshabilitado={datos.pagos.length === 0} />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  navegacion: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  flecha: { backgroundColor: colores.secundario, borderRadius: 22 },
  mes: { fontSize: 18, fontWeight: '900', color: colores.tinta },
  monto: { fontSize: 40, fontWeight: '900', color: colores.tinta, letterSpacing: -1 },
  gris: { fontSize: 13, color: colores.gris },
  barraFondo: { height: 10, borderRadius: 5, backgroundColor: colores.linea, overflow: 'hidden' },
  barraRelleno: { height: '100%', borderRadius: 5, backgroundColor: colores.acento },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  grafico: { flexDirection: 'row', height: 170, alignItems: 'flex-end', gap: 8 },
  columna: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  pista: { width: '70%', flex: 1, justifyContent: 'flex-end' },
  esperado: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colores.linea, borderRadius: 8 },
  cobrado: { width: '100%', borderRadius: 8 },
  etiquetaMes: { marginTop: 6, fontSize: 12, color: colores.gris },
  leyenda: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: espacios.m, justifyContent: 'center' },
  punto: { width: 10, height: 10, borderRadius: 5, marginLeft: 6 },
});
