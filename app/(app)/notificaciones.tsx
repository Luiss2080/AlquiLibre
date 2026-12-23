import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonRedondo,
  Chips,
  EncabezadoApp,
  EsqueletoLista,
  FilaDeslizable,
  Hoja,
  Pantalla,
  Pulsa,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import { leerBandeja, marcarLeido, marcarNoLeido, marcarTodos } from '../../src/db/bandeja';
import type { AvisoApp, TipoAviso } from '../../src/lib/bandeja';
import { volver } from '../../src/lib/navegacion';
import { vacios } from '../../src/ui/imagenes';
import { fechaCorta } from '../../src/ui/formato';
import { colores, espacios } from '../../src/ui/tokens';

type Filtro = 'todos' | 'sin_leer' | 'cobros' | 'contratos' | 'reclamos';

const ICONO: Record<TipoAviso, { icono: keyof typeof Ionicons.glyphMap; color: string; fondo: string }> = {
  moroso: { icono: 'warning', color: colores.peligro, fondo: '#FEE2E2' },
  cobro: { icono: 'cash', color: colores.acentoOscuro, fondo: '#D1FAE5' },
  vence: { icono: 'calendar', color: colores.avisoOscuro, fondo: '#FEF3C7' },
  vencido: { icono: 'calendar-clear', color: colores.peligro, fondo: '#FEE2E2' },
  reclamo: { icono: 'construct', color: colores.secundario, fondo: colores.azulClaro },
};

function grupoDe(fecha: string, hoy: string): string {
  if (fecha === hoy) return 'Hoy';
  if (fecha > hoy) return 'Próximos días';
  return fecha.slice(0, 7) === hoy.slice(0, 7) ? 'Este mes' : 'Anteriores';
}

export default function Notificaciones() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [avisos, setAvisos] = useState<AvisoApp[] | null>(null);
  const [leidos, setLeidos] = useState<Set<string>>(new Set());
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    const b = await leerBandeja(db);
    setAvisos(b.avisos);
    setLeidos(b.leidos);
  }, [db]);
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  async function refrescar() {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  }

  async function abrir(a: AvisoApp) {
    await marcarLeido(db, a.clave);
    setLeidos((s) => new Set(s).add(a.clave));
    if (a.reclamoId) router.push({ pathname: '/reclamo/[id]', params: { id: a.reclamoId } });
    else if (a.inquilinoId) router.push({ pathname: '/inquilino/[id]', params: { id: a.inquilinoId } });
  }

  async function alternarLeido(a: AvisoApp) {
    const leido = leidos.has(a.clave);
    if (leido) await marcarNoLeido(db, a.clave);
    else await marcarLeido(db, a.clave);
    await cargar();
    dialogos.toast({
      mensaje: leido ? 'Marcado como no leído' : 'Marcado como leído',
      tipo: 'info',
      accion: { texto: 'Deshacer', alPresionar: () => (leido ? marcarLeido(db, a.clave) : marcarNoLeido(db, a.clave)).then(cargar) },
    });
  }

  async function leerTodos() {
    if (!avisos) return;
    const pendientes = avisos.filter((a) => !leidos.has(a.clave)).map((a) => a.clave);
    if (pendientes.length === 0) return;
    await marcarTodos(db, pendientes);
    await cargar();
    dialogos.toast({
      mensaje: `${pendientes.length} avisos marcados como leídos`,
      accion: {
        texto: 'Deshacer',
        alPresionar: () => Promise.all(pendientes.map((c) => marcarNoLeido(db, c))).then(cargar),
      },
    });
  }

  const sinLeer = (avisos ?? []).filter((a) => !leidos.has(a.clave)).length;
  const visibles = (avisos ?? []).filter((a) => {
    if (filtro === 'sin_leer') return !leidos.has(a.clave);
    if (filtro === 'cobros') return a.tipo === 'moroso' || a.tipo === 'cobro';
    if (filtro === 'contratos') return a.tipo === 'vence' || a.tipo === 'vencido';
    if (filtro === 'reclamos') return a.tipo === 'reclamo';
    return true;
  });
  const hoy = new Date();
  const hoyIso = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  const grupos = visibles.reduce<Record<string, AvisoApp[]>>((acc, a) => {
    (acc[grupoDe(a.fecha, hoyIso)] ??= []).push(a);
    return acc;
  }, {});
  const orden = ['Próximos días', 'Hoy', 'Este mes', 'Anteriores'].filter((g) => grupos[g]);

  return (
    <Pantalla
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
      encabezado={
        <EncabezadoApp
          titulo="Notificaciones"
          subtitulo={avisos ? (sinLeer ? `${sinLeer} sin leer` : 'Estás al día') : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={<BotonRedondo icono="checkmark-done" etiqueta="Marcar todas como leídas" onPress={leerTodos} />}
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<Filtro>
            etiqueta="Filtrar avisos"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              { valor: 'sin_leer', texto: `Sin leer${sinLeer ? ` (${sinLeer})` : ''}`, icono: 'ellipse' },
              { valor: 'cobros', texto: 'Cobros', icono: 'cash-outline' },
              { valor: 'contratos', texto: 'Contratos', icono: 'calendar-outline' },
              { valor: 'reclamos', texto: 'Reclamos', icono: 'construct-outline' },
            ]}
          />
        </Hoja>
      </Aparece>

      {avisos === null ? (
        <EsqueletoLista filas={5} />
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.notificaciones}
            titulo={avisos.length === 0 ? 'No tienes avisos' : 'Nada en este filtro'}
            mensaje={avisos.length === 0 ? 'Aquí verás morosos, cobros de los próximos días, contratos por vencer y reclamos abiertos.' : 'Prueba con otro filtro.'}
          />
        </Aparece>
      ) : (
        orden.map((g, n) => (
          <View key={g} style={{ gap: espacios.m }}>
            <Aparece indice={n * 3 + 1}>
              <TituloSeccion titulo={g} subtitulo={`${grupos[g].length} avisos`} />
            </Aparece>
            {grupos[g].map((a, i) => {
              const leido = leidos.has(a.clave);
              const ic = ICONO[a.tipo];
              return (
                <Aparece key={a.clave} indice={n * 3 + i + 2}>
                  <View style={estilos.sombra}>
                    <FilaDeslizable
                      acciones={[
                        {
                          texto: leido ? 'No leído' : 'Leído',
                          icono: leido ? 'mail-unread-outline' : 'mail-open-outline',
                          color: colores.secundario,
                          alPresionar: () => alternarLeido(a),
                        },
                      ]}
                    >
                      <Pulsa
                        onPress={() => abrir(a)}
                        onLongPress={() =>
                          dialogos.opciones(a.titulo, [
                            { icono: leido ? 'mail-unread-outline' : 'mail-open-outline', texto: leido ? 'Marcar como no leído' : 'Marcar como leído', onPress: () => alternarLeido(a) },
                            { icono: 'open-outline', texto: 'Abrir', onPress: () => abrir(a) },
                          ])
                        }
                        accessibilityLabel={`${leido ? '' : 'Sin leer. '}${a.titulo}. ${a.mensaje}`}
                        style={[estilos.fila, !leido && estilos.filaNueva]}
                      >
                        <View style={estilos.contenido}>
                          <View style={[estilos.icono, { backgroundColor: ic.fondo }]}>
                            <Ionicons name={ic.icono} size={22} color={ic.color} />
                          </View>
                          <View style={{ flex: 1, gap: 2 }}>
                            <Text style={[estilos.titulo, leido && estilos.tituloLeido]} numberOfLines={2}>
                              {a.titulo}
                            </Text>
                            <Text style={estilos.mensaje}>{a.mensaje}</Text>
                            <Text style={estilos.fecha}>{fechaCorta(a.fecha)}</Text>
                          </View>
                          {!leido ? <View style={estilos.punto} accessibilityElementsHidden /> : null}
                        </View>
                      </Pulsa>
                    </FilaDeslizable>
                  </View>
                </Aparece>
              );
            })}
          </View>
        ))
      )}
      {avisos && avisos.length > 0 ? <Text style={estilos.pista}>Desliza un aviso a la izquierda o mantenlo presionado para más opciones.</Text> : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  sombra: { borderRadius: 18, backgroundColor: colores.blanco, shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  fila: { padding: espacios.l, backgroundColor: colores.blanco },
  filaNueva: { backgroundColor: '#F8FBFF' },
  contenido: { flexDirection: 'row', alignItems: 'flex-start', gap: espacios.m },
  icono: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 15, fontWeight: '800', color: colores.tinta },
  tituloLeido: { fontWeight: '600', color: '#334155' },
  mensaje: { fontSize: 13.5, color: colores.gris, lineHeight: 18 },
  fecha: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: colores.secundario, marginTop: 6 },
  pista: { fontSize: 12.5, color: colores.gris, textAlign: 'center' },
});
