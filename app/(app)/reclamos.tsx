import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonDegradado,
  BotonRedondo,
  Buscador,
  Chip,
  Chips,
  EncabezadoApp,
  EsqueletoLista,
  FilaDeslizable,
  Grilla,
  Hoja,
  Pantalla,
  Pulsa,
  useDialogos,
} from '../../src/components/ui';
import { cambiarEstadoReclamo, eliminarReclamo, listarReclamos, restaurarReclamo, type EstadoReclamo, type ReclamoDeLista } from '../../src/db/reclamos';
import { coincide } from '../../src/lib/catalogo';
import { volver } from '../../src/lib/navegacion';
import { categoriaDe, ESTADOS_RECLAMO, PRIORIDADES, siguienteEstado } from '../../src/lib/reclamos';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { fechaCorta } from '../../src/ui/formato';
import { colores, espacios } from '../../src/ui/tokens';

type Filtro = 'activos' | EstadoReclamo | 'todos';

export default function Reclamos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const borra = usePermiso('gestionarInquilinos');
  const [lista, setLista] = useState<ReclamoDeLista[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('activos');
  const [busqueda, setBusqueda] = useState('');
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(() => listarReclamos(db).then(setLista), [db]);
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  async function avanzar(r: ReclamoDeLista) {
    const nuevo = siguienteEstado(r.estado);
    await cambiarEstadoReclamo(db, r.id, nuevo);
    await cargar();
    dialogos.toast({
      mensaje: `«${r.asunto}» pasó a ${ESTADOS_RECLAMO[nuevo].texto.toLowerCase()}`,
      accion: { texto: 'Deshacer', alPresionar: () => cambiarEstadoReclamo(db, r.id, r.estado).then(cargar) },
    });
  }

  async function borrar(r: ReclamoDeLista) {
    const ok = await dialogos.confirmar({ titulo: '¿Borrar este reclamo?', mensaje: r.asunto, peligro: true, textoAceptar: 'Borrar', icono: 'trash-outline' });
    if (!ok) return;
    await eliminarReclamo(db, r.id);
    await cargar();
    dialogos.toast({ mensaje: 'Reclamo borrado', tipo: 'info', accion: { texto: 'Deshacer', alPresionar: () => restaurarReclamo(db, r).then(cargar) } });
  }

  function opciones(r: ReclamoDeLista) {
    const sig = siguienteEstado(r.estado);
    dialogos.opciones(r.asunto, [
      { icono: 'open-outline', texto: 'Ver seguimiento', onPress: () => router.push({ pathname: '/reclamo/[id]', params: { id: r.id } }) },
      { icono: ESTADOS_RECLAMO[sig].icono, texto: r.estado === 'resuelto' ? 'Reabrir' : `Pasar a «${ESTADOS_RECLAMO[sig].texto}»`, variante: 'acento', onPress: () => avanzar(r) },
      ...(borra ? [{ icono: 'trash-outline' as const, texto: 'Borrar', peligro: true, onPress: () => borrar(r) }] : []),
    ]);
  }

  const todos = lista ?? [];
  const cuenta = (e: EstadoReclamo) => todos.filter((r) => r.estado === e).length;
  const visibles = todos.filter(
    (r) =>
      (filtro === 'todos' || (filtro === 'activos' ? r.estado !== 'resuelto' : r.estado === filtro)) &&
      coincide(busqueda, r.asunto, r.detalle, r.propiedad, r.inquilino, categoriaDe(r.categoria).texto),
  );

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
          titulo="Reclamos"
          subtitulo={lista ? `${cuenta('abierto')} abiertos · ${cuenta('en_curso')} en curso` : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={<BotonRedondo icono="add" etiqueta="Nuevo reclamo" onPress={() => router.push('/reclamo-form')} />}
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por asunto, propiedad o inquilino" />
          <Chips<Filtro>
            etiqueta="Filtrar reclamos"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'activos', texto: 'Pendientes' },
              { valor: 'abierto', texto: `Abiertos (${cuenta('abierto')})` },
              { valor: 'en_curso', texto: `En curso (${cuenta('en_curso')})` },
              { valor: 'resuelto', texto: `Resueltos (${cuenta('resuelto')})` },
              { valor: 'todos', texto: 'Todos' },
            ]}
          />
        </Hoja>
      </Aparece>

      {lista === null ? (
        <EsqueletoLista />
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={todos.length === 0 ? vacios.ayuda : vacios.busqueda}
            titulo={todos.length === 0 ? 'Sin reclamos' : 'Nada por aquí'}
            mensaje={todos.length === 0 ? 'Anota aquí lo que te piden tus inquilinos (una ducha que gotea, una luz que no prende) y sigue su estado hasta resolverlo.' : 'No hay reclamos con este filtro.'}
            accion={todos.length === 0 ? 'Anotar un reclamo' : undefined}
            iconoAccion="add-circle-outline"
            onAccion={() => router.push('/reclamo-form')}
          />
        </Aparece>
      ) : (
        <Grilla columnas={2} separacion={12}>
          {visibles.map((r, i) => {
            const cat = categoriaDe(r.categoria);
            const est = ESTADOS_RECLAMO[r.estado];
            const sig = siguienteEstado(r.estado);
            return (
              <Aparece key={r.id} indice={i + 1}>
                <View style={estilos.sombra}>
                  <FilaDeslizable
                    acciones={[
                      { texto: r.estado === 'resuelto' ? 'Reabrir' : ESTADOS_RECLAMO[sig].texto, icono: ESTADOS_RECLAMO[sig].icono, color: colores.acento, alPresionar: () => avanzar(r) },
                      ...(borra ? [{ texto: 'Borrar', icono: 'trash-outline' as const, color: colores.peligro, alPresionar: () => borrar(r) }] : []),
                    ]}
                  >
                    <Pulsa
                      onPress={() => router.push({ pathname: '/reclamo/[id]', params: { id: r.id } })}
                      onLongPress={() => opciones(r)}
                      accessibilityLabel={`${r.asunto}. ${est.texto}. Prioridad ${PRIORIDADES[r.prioridad].texto}`}
                      style={estilos.tarjeta}
                    >
                      <View style={estilos.fila}>
                        <View style={estilos.icono}>
                          <Ionicons name={cat.icono} size={22} color={colores.secundario} />
                        </View>
                        <View style={{ flex: 1, gap: 4 }}>
                          <Text style={estilos.asunto} numberOfLines={2}>
                            {r.asunto}
                          </Text>
                          <Text style={estilos.detalle} numberOfLines={1}>
                            {[r.propiedad, r.inquilino].filter(Boolean).join(' · ') || cat.texto} · {fechaCorta(r.creado.slice(0, 10))}
                          </Text>
                          <View style={estilos.chips}>
                            <Chip texto={est.texto} tono={est.tono} icono={est.icono} />
                            <Chip texto={`Prioridad ${PRIORIDADES[r.prioridad].texto.toLowerCase()}`} tono={PRIORIDADES[r.prioridad].tono} />
                          </View>
                        </View>
                        <Pulsa onPress={() => opciones(r)} accessibilityLabel={`Opciones de ${r.asunto}`} hitSlop={8}>
                          <Ionicons name="ellipsis-vertical" size={20} color={colores.gris} />
                        </Pulsa>
                      </View>
                    </Pulsa>
                  </FilaDeslizable>
                </View>
              </Aparece>
            );
          })}
        </Grilla>
      )}
      {lista && lista.length > 0 ? (
        <BotonDegradado texto="Anotar un reclamo" icono="add-circle-outline" onPress={() => router.push('/reclamo-form')} />
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  sombra: { borderRadius: 18, backgroundColor: colores.blanco, shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  tarjeta: { padding: espacios.l, backgroundColor: colores.blanco },
  fila: { flexDirection: 'row', alignItems: 'flex-start', gap: espacios.m },
  icono: { width: 44, height: 44, borderRadius: 14, backgroundColor: colores.azulClaro, alignItems: 'center', justifyContent: 'center' },
  asunto: { fontSize: 15.5, fontWeight: '800', color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
});
