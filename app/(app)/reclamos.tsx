import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonDegradado,
  BotonRedondo,
  Buscador,
  Chip,
  Chips,
  EncabezadoApp,
  ErrorCarga,
  EsqueletoLista,
  FilaDeslizable,
  Grilla,
  Hoja,
  Pantalla,
  Pulsa,
  useDialogos,
} from '../../src/components/ui';
import {
  cambiarEstadoReclamo,
  eliminarReclamo,
  listarReclamos,
  restaurarReclamo,
  type EstadoReclamo,
  type ReclamoDeLista,
} from '../../src/db/reclamos';
import { coincide } from '../../src/lib/catalogo';
import { volver } from '../../src/lib/navegacion';
import { categoriaDe, ESTADOS_RECLAMO, PRIORIDADES, siguienteEstado } from '../../src/lib/reclamos';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { fechaCorta } from '../../src/ui/formato';
import { espacios } from '../../src/ui/tokens';
import { useColores } from '../../src/ui/tema';

type Filtro = 'activos' | EstadoReclamo | 'todos';

export default function Reclamos() {
  const colores = useColores();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const borra = usePermiso('gestionarInquilinos');
  const [lista, setLista] = useState<ReclamoDeLista[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('activos');
  const [busqueda, setBusqueda] = useState('');
  const [refrescando, setRefrescando] = useState(false);

  const [errorCarga, setErrorCarga] = useState(false);
  const fallo = (e: unknown) => {
    console.error(e);
    setErrorCarga(true);
  };
  const cargar = useCallback(() => {
    setErrorCarga(false);
    return listarReclamos(db).then(setLista).catch(fallo);
  }, [db]);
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
      accion: {
        texto: 'Deshacer',
        alPresionar: () => cambiarEstadoReclamo(db, r.id, r.estado).then(cargar),
      },
    });
  }

  async function borrar(r: ReclamoDeLista) {
    const ok = await dialogos.confirmar({
      titulo: '¿Borrar este reclamo?',
      mensaje: r.asunto,
      peligro: true,
      textoAceptar: 'Borrar',
      icono: 'trash-outline',
    });
    if (!ok) return;
    await eliminarReclamo(db, r.id);
    await cargar();
    dialogos.toast({
      mensaje: 'Reclamo borrado',
      tipo: 'info',
      accion: { texto: 'Deshacer', alPresionar: () => restaurarReclamo(db, r).then(cargar) },
    });
  }

  function opciones(r: ReclamoDeLista) {
    const sig = siguienteEstado(r.estado);
    dialogos.opciones(r.asunto, [
      {
        icono: 'open-outline',
        texto: 'Ver seguimiento',
        onPress: () => router.push({ pathname: '/reclamo/[id]', params: { id: r.id } }),
      },
      {
        icono: ESTADOS_RECLAMO[sig].icono,
        texto: r.estado === 'resuelto' ? 'Reabrir' : `Pasar a «${ESTADOS_RECLAMO[sig].texto}»`,
        variante: 'acento',
        onPress: () => avanzar(r),
      },
      ...(borra
        ? [
            {
              icono: 'trash-outline' as const,
              texto: 'Borrar',
              peligro: true,
              onPress: () => borrar(r),
            },
          ]
        : []),
    ]);
  }

  const todos = lista ?? [];
  const cuenta = (e: EstadoReclamo) => todos.filter((r) => r.estado === e).length;
  const visibles = todos.filter(
    (r) =>
      (filtro === 'todos' ||
        (filtro === 'activos' ? r.estado !== 'resuelto' : r.estado === filtro)) &&
      coincide(
        busqueda,
        r.asunto,
        r.detalle,
        r.propiedad,
        r.inquilino,
        categoriaDe(r.categoria).texto,
      ),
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
          subtitulo={
            lista ? `${cuenta('abierto')} abiertos · ${cuenta('en_curso')} en curso` : 'Cargando…'
          }
          onAtras={() => volver(router)}
          acciones={
            <BotonRedondo
              icono="add"
              etiqueta="Nuevo reclamo"
              onPress={() => router.push('/reclamo-form')}
            />
          }
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador
            valor={busqueda}
            onCambiar={setBusqueda}
            placeholder="Buscar por asunto, propiedad o inquilino"
          />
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

      {errorCarga ? (
        <ErrorCarga onReintentar={cargar} />
      ) : lista === null ? (
        <EsqueletoLista />
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={todos.length === 0 ? vacios.ayuda : vacios.busqueda}
            titulo={todos.length === 0 ? 'Sin reclamos' : 'Nada por aquí'}
            mensaje={
              todos.length === 0
                ? 'Anota aquí lo que te piden tus inquilinos (una ducha que gotea, una luz que no prende) y sigue su estado hasta resolverlo.'
                : 'No hay reclamos con este filtro.'
            }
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
                <View className="rounded-boton bg-superficie shadow-fila">
                  <FilaDeslizable
                    acciones={[
                      {
                        texto: r.estado === 'resuelto' ? 'Reabrir' : ESTADOS_RECLAMO[sig].texto,
                        icono: ESTADOS_RECLAMO[sig].icono,
                        color: colores.acento,
                        alPresionar: () => avanzar(r),
                      },
                      ...(borra
                        ? [
                            {
                              texto: 'Borrar',
                              icono: 'trash-outline' as const,
                              color: colores.peligro,
                              alPresionar: () => borrar(r),
                            },
                          ]
                        : []),
                    ]}
                  >
                    <View className="flex-row bg-superficie">
                      <View className="flex-1">
                        <Pulsa
                          onPress={() =>
                            router.push({ pathname: '/reclamo/[id]', params: { id: r.id } })
                          }
                          onLongPress={() => opciones(r)}
                          accessibilityLabel={`${r.asunto}. ${est.texto}. Prioridad ${PRIORIDADES[r.prioridad].texto}`}
                          style={{ padding: espacios.l, backgroundColor: colores.superficie }}
                        >
                          <View className="flex-row items-start gap-3">
                            <View className="h-11 w-11 items-center justify-center rounded-icono bg-azul-claro">
                              <Ionicons name={cat.icono} size={22} color={colores.secundario} />
                            </View>
                            <View className="flex-1 gap-1">
                              <Text
                                className="text-15.5 font-extrabold text-tinta"
                                numberOfLines={2}
                              >
                                {r.asunto}
                              </Text>
                              <Text className="text-13 text-gris" numberOfLines={1}>
                                {[r.propiedad, r.inquilino].filter(Boolean).join(' · ') ||
                                  cat.texto}{' '}
                                · {fechaCorta(r.creado.slice(0, 10))}
                              </Text>
                              <View className="mt-0.5 flex-row flex-wrap gap-1.5">
                                <Chip texto={est.texto} tono={est.tono} icono={est.icono} />
                                <Chip
                                  texto={`Prioridad ${PRIORIDADES[r.prioridad].texto.toLowerCase()}`}
                                  tono={PRIORIDADES[r.prioridad].tono}
                                />
                              </View>
                            </View>
                          </View>
                        </Pulsa>
                      </View>
                      {/* Fuera del botón de la tarjeta: en la web un botón no puede ir dentro de otro. */}
                      <Pressable
                        onPress={() => opciones(r)}
                        accessibilityRole="button"
                        accessibilityLabel={`Opciones de ${r.asunto}`}
                        hitSlop={8}
                        className="px-3 pt-4"
                      >
                        <Ionicons name="ellipsis-vertical" size={20} color={colores.gris} />
                      </Pressable>
                    </View>
                  </FilaDeslizable>
                </View>
              </Aparece>
            );
          })}
        </Grilla>
      )}
      {lista && lista.length > 0 ? (
        <BotonDegradado
          texto="Anotar un reclamo"
          icono="add-circle-outline"
          onPress={() => router.push('/reclamo-form')}
        />
      ) : null}
    </Pantalla>
  );
}
