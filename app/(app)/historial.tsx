import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonRedondo,
  Buscador,
  Chips,
  Contador,
  EncabezadoApp,
  EsqueletoLista,
  Hoja,
  OpcionHoja,
  Pantalla,
  Pulsa,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import { listarHistorial, type PagoHistorial } from '../../src/db/pagos';
import { metodoDe } from '../../src/lib/catalogo';
import { compartirCsv } from '../../src/lib/compartir';
import { aCSV } from '../../src/lib/csv';
import { fechaLarga } from '../../src/lib/calendario';
import { formatearMontoCorto } from '../../src/lib/format';
import { agruparPorDia, filtrarHistorial, type Orden, type RangoHistorial } from '../../src/lib/historial';
import { volver } from '../../src/lib/navegacion';
import { formatearNumeroRecibo } from '../../src/lib/recibo';
import { usePermiso } from '../../src/lib/sesion';
import { tipos, vacios } from '../../src/ui/imagenes';
import { periodoCorto } from '../../src/ui/formato';
import { colores, espacios } from '../../src/ui/tokens';

type Metodo = 'todos' | 'efectivo' | 'transferencia' | 'qr';
const ORDENES: { valor: Orden; texto: string; icono: keyof typeof Ionicons.glyphMap }[] = [
  { valor: 'recientes', texto: 'Más recientes primero', icono: 'arrow-down' },
  { valor: 'antiguos', texto: 'Más antiguos primero', icono: 'arrow-up' },
  { valor: 'mayor', texto: 'Monto mayor primero', icono: 'trending-up' },
  { valor: 'menor', texto: 'Monto menor primero', icono: 'trending-down' },
];

export default function Historial() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const exporta = usePermiso('exportar');
  const [lista, setLista] = useState<PagoHistorial[] | null>(null);
  const [metodo, setMetodo] = useState<Metodo>('todos');
  const [rango, setRango] = useState<RangoHistorial>('todo');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<Orden>('recientes');
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(() => listarHistorial(db).then(setLista), [db]);
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const visibles = filtrarHistorial(lista ?? [], { metodo, rango, busqueda, orden });
  const total = visibles.reduce((t, g) => t + g.monto, 0);
  // Agrupado por día solo cuando se ordena por fecha; por monto va en una sola lista.
  const grupos = orden === 'recientes' || orden === 'antiguos' ? agruparPorDia(visibles) : [{ fecha: '', pagos: visibles }];

  function elegirOrden() {
    dialogos.opciones(
      'Ordenar pagos',
      ORDENES.map((o) => ({ icono: o.icono, texto: o.texto, marcada: o.valor === orden, onPress: () => setOrden(o.valor) })),
    );
  }

  async function exportar() {
    const csv = aCSV(
      ['Fecha', 'Período', 'Inquilino', 'Propiedad', 'Método', 'Recibo', 'Monto'],
      visibles.map((g) => [g.fecha, g.periodo, g.inquilino, g.propiedad, metodoDe(g.metodo).texto, g.recibo_nro !== null ? formatearNumeroRecibo(g.recibo_nro) : '', g.monto]),
    );
    const listo = await compartirCsv('alquilibre-historial.csv', csv, 'Historial de pagos').catch(() => false);
    if (listo) dialogos.toast({ mensaje: `${visibles.length} pagos exportados` });
    else await dialogos.avisar({ titulo: 'No disponible', mensaje: 'Este teléfono no permite compartir archivos.', tipo: 'aviso' });
  }

  function opcionesDe(g: PagoHistorial) {
    dialogos.opciones(`${g.inquilino} · ${formatearMontoCorto(g.monto)}`, [
      { icono: 'receipt-outline', texto: 'Ver recibo', onPress: () => router.push({ pathname: '/recibo/[id]', params: { id: g.id } }) },
      { icono: 'person-outline', texto: 'Ver inquilino', onPress: () => router.push({ pathname: '/inquilino/[id]', params: { id: g.inquilino_id } }) },
      ...(g.propiedad_id
        ? [{ icono: 'business-outline' as const, texto: 'Ver propiedad', onPress: () => router.push({ pathname: '/propiedad/[id]', params: { id: g.propiedad_id! } }) }]
        : []),
    ]);
  }

  return (
    <Pantalla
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
      encabezado={
        <EncabezadoApp
          titulo="Historial de pagos"
          subtitulo={lista ? `${lista.length} pagos registrados` : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={
            <>
              <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={elegirOrden} />
              {exporta ? <BotonRedondo icono="share-outline" etiqueta="Exportar a CSV" onPress={exportar} /> : null}
            </>
          }
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por inquilino, propiedad o recibo" />
          <Chips<RangoHistorial>
            etiqueta="Rango de fechas"
            valor={rango}
            onCambiar={setRango}
            opciones={[
              { valor: 'todo', texto: 'Todo' },
              { valor: 'mes', texto: 'Este mes' },
              { valor: 'tres', texto: '3 meses' },
              { valor: 'anio', texto: 'Este año' },
            ]}
          />
          <Chips<Metodo>
            etiqueta="Método de pago"
            valor={metodo}
            onCambiar={setMetodo}
            opciones={[
              { valor: 'todos', texto: 'Todos los métodos' },
              { valor: 'efectivo', texto: 'Efectivo', icono: 'cash-outline' },
              { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal-outline' },
              { valor: 'qr', texto: 'QR', icono: 'qr-code-outline' },
            ]}
          />
          <Pulsa onPress={elegirOrden} accessibilityLabel={`Orden: ${ORDENES.find((o) => o.valor === orden)?.texto}`} style={estilos.resumen}>
            <View style={estilos.filaResumen}>
              <View>
                <Text style={estilos.gris}>{visibles.length} pagos</Text>
                <Contador valor={total} formato={formatearMontoCorto} style={estilos.total} />
              </View>
              <View style={estilos.orden}>
                <Ionicons name="swap-vertical" size={16} color={colores.secundario} />
                <Text style={estilos.textoOrden}>{ORDENES.find((o) => o.valor === orden)?.texto}</Text>
              </View>
            </View>
          </Pulsa>
        </Hoja>
      </Aparece>

      {lista === null ? (
        <EsqueletoLista filas={6} />
      ) : lista.length === 0 ? (
        <Aviso imagen={vacios.pagos} titulo="Todavía no hay pagos" mensaje="Cuando registres cobros, aparecerán aquí ordenados por fecha." accion="Registrar un pago" iconoAccion="cash-outline" onAccion={() => router.push('/registrar-pago')} />
      ) : visibles.length === 0 ? (
        <Aviso imagen={vacios.busqueda} titulo="Sin resultados" mensaje="Prueba con otra palabra o cambia los filtros." />
      ) : (
        grupos.map((gr, n) => (
          <Aparece key={gr.fecha || 'todos'} indice={Math.min(n + 1, 8)} style={{ gap: espacios.m }}>
            {gr.fecha ? (
              <TituloSeccion titulo={fechaLarga(gr.fecha)} subtitulo={`${gr.pagos.length} ${gr.pagos.length === 1 ? 'pago' : 'pagos'} · ${formatearMontoCorto(gr.pagos.reduce((t, g) => t + g.monto, 0))}`} />
            ) : null}
            <Hoja relleno={espacios.m}>
              {gr.pagos.map((g, i) => (
                <View key={g.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="receipt"
                    imagen={g.tipo ? tipos[g.tipo] : undefined}
                    texto={g.inquilino}
                    detalle={`${g.propiedad ?? '—'} · ${periodoCorto(g.periodo)} · ${metodoDe(g.metodo).texto}`}
                    onPress={() => opcionesDe(g)}
                    derecha={<Text style={estilos.monto}>{formatearMontoCorto(g.monto)}</Text>}
                  />
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  resumen: { backgroundColor: colores.fondo, borderRadius: 18, padding: espacios.m },
  filaResumen: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacios.m },
  gris: { fontSize: 12.5, color: colores.gris },
  total: { fontSize: 20, fontWeight: '900', color: colores.tinta },
  orden: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  textoOrden: { fontSize: 12.5, fontWeight: '700', color: colores.secundario, flexShrink: 1 },
  monto: { fontSize: 15, fontWeight: '800', color: colores.tinta },
});
