import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import {
  AccesoRapido,
  Aparece,
  AvatarCuenta,
  Aviso,
  BotonRedondo,
  Chip,
  Contador,
  EncabezadoApp,
  Esqueleto,
  Grilla,
  Hoja,
  IconoMarca,
  OpcionHoja,
  Pantalla,
  Pulsa,
  Separador,
  TituloSeccion,
  useDialogos,
  useReducirMovimiento,
} from '../../../src/components/ui';
import { contarNoLeidos } from '../../../src/db/bandeja';
import {
  estadisticas,
  listarCobros,
  listarUltimosPagos,
  resumenDelMes,
  type Cobro,
  type Estadisticas,
  type ResumenMes,
} from '../../../src/db/pagos';
import { formatearMontoCorto } from '../../../src/lib/format';
import { diasParaVencer } from '../../../src/lib/pagos';
import { etiquetaRol } from '../../../src/lib/roles';
import { nombreMes, saludoPorHora } from '../../../src/lib/saludo';
import { cambiarPreferencia, usePreferencias } from '../../../src/lib/preferencias';
import { cerrarSesion, usePermiso, useSesion } from '../../../src/lib/sesion';
import { marca, tipos, vacios } from '../../../src/ui/imagenes';
import { periodoCorto } from '../../../src/ui/formato';
import { colores, espacios } from '../../../src/ui/tokens';

type UltimoPago = Awaited<ReturnType<typeof listarUltimosPagos>>[number];

function textoVencimiento(dias: number) {
  if (dias < 0) return `Venció hace ${-dias} ${dias === -1 ? 'día' : 'días'}`;
  if (dias === 0) return 'Vence hoy';
  return `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}`;
}

/** Barra de avance que se llena con animación al cargar. */
function BarraAvance({ avance }: { avance: number }) {
  const reducir = useReducirMovimiento();
  const [ancho] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reducir) ancho.setValue(avance);
    else Animated.timing(ancho, { toValue: avance, duration: 900, useNativeDriver: false }).start();
  }, [avance, ancho, reducir]);
  return (
    <View
      className="h-2.5 overflow-hidden rounded-full bg-linea"
      accessibilityLabel={`${avance} por ciento cobrado`}
    >
      {/* Animated.View no recibe className: el ancho animado y el color van en style. */}
      <Animated.View
        style={{
          height: '100%',
          borderRadius: 999,
          backgroundColor: colores.acento,
          width: ancho.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
        }}
      />
    </View>
  );
}

export default function Inicio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const gestiona = usePermiso('gestionarInquilinos');
  const ahora = new Date();
  const [resumen, setResumen] = useState<ResumenMes | null>(null);
  const [ultimos, setUltimos] = useState<UltimoPago[]>([]);
  const [vencimientos, setVencimientos] = useState<Cobro[]>([]);
  const [stats, setStats] = useState<Estadisticas>({
    pagosDelMes: 0,
    recibosEmitidos: 0,
    propiedades: 0,
    ocupadas: 0,
  });
  const [noLeidos, setNoLeidos] = useState(0);
  const [refrescando, setRefrescando] = useState(false);
  const { ocultarMontos } = usePreferencias();
  const verResumen = usePermiso('verResumen');

  const cargar = useCallback(() => {
    const hoy = new Date();
    resumenDelMes(db).then(setResumen);
    listarUltimosPagos(db, 4).then(setUltimos);
    listarCobros(db).then((cs) =>
      setVencimientos(
        cs
          .filter((c) => {
            const d = diasParaVencer(c.finContrato, hoy);
            return d !== null && d <= 30;
          })
          .sort(
            (a, b) =>
              (diasParaVencer(a.finContrato, hoy) ?? 0) - (diasParaVencer(b.finContrato, hoy) ?? 0),
          )
          .slice(0, 3),
      ),
    );
    estadisticas(db).then(setStats);
    contarNoLeidos(db)
      .then(setNoLeidos)
      .catch(() => setNoLeidos(0));
  }, [db]);
  useFocusEffect(cargar);

  async function salir() {
    const ok = await dialogos.confirmar({
      titulo: '¿Cerrar sesión?',
      mensaje: 'Tus datos quedan guardados en este teléfono.',
      icono: 'log-out-outline',
    });
    if (ok) await cerrarSesion();
  }

  const cobrado = resumen?.cobrado ?? 0;
  const esperado = resumen?.esperado ?? 0;
  const morosos = resumen?.morosos ?? 0;
  const avance = esperado > 0 ? Math.min(100, Math.round((cobrado / esperado) * 100)) : 0;
  const nombre = sesion?.nombre.split(' ')[0] ?? '';
  const sinPropiedades = resumen !== null && stats.propiedades === 0;
  const monto = (n: number) => (ocultarMontos ? 'Bs •••' : formatearMontoCorto(n));

  function refrescar() {
    setRefrescando(true);
    cargar();
    setTimeout(() => setRefrescando(false), 500);
  }

  return (
    <Pantalla
      conBarraInferior
      solape={36}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={refrescar}
          tintColor={colores.secundario}
        />
      }
      encabezado={
        <EncabezadoApp
          solape={36}
          izquierda={
            <Pulsa onPress={() => router.push('/perfil')} accessibilityLabel="Mi perfil">
              <AvatarCuenta nombre={sesion?.nombre ?? '?'} tamano={52} claro />
            </Pulsa>
          }
          antetitulo={`${saludoPorHora(ahora.getHours())} · @${sesion?.usuario ?? ''}`}
          titulo={nombre}
          subtitulo={
            sesion
              ? sesion.rol === 'duenio'
                ? etiquetaRol(sesion.rol)
                : `${etiquetaRol(sesion.rol)} de ${sesion.titular}`
              : undefined
          }
          acciones={
            <>
              <BotonRedondo
                icono="notifications-outline"
                etiqueta="Notificaciones"
                contador={noLeidos}
                onPress={() => router.push('/notificaciones')}
              />
              <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={salir} />
            </>
          }
        />
      }
    >
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View style={estilos.filaMarca}>
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <View style={{ flex: 1 }}>
              <Text style={estilos.app}>AlquiLibre</Text>
              <Text style={estilos.gris}>Cobrado en {nombreMes(ahora)}</Text>
            </View>
          </View>
          <View className="min-h-14 flex-row items-center justify-between gap-3">
            {resumen === null ? (
              <Esqueleto ancho="60%" alto={44} radio={12} />
            ) : ocultarMontos ? (
              <Text style={estilos.monto} accessibilityLabel="Monto oculto">
                Bs •••
              </Text>
            ) : (
              <Contador
                valor={cobrado}
                formato={formatearMontoCorto}
                style={estilos.monto}
                accessibilityLabel={`Cobrado: ${formatearMontoCorto(cobrado)} de ${formatearMontoCorto(esperado)}`}
              />
            )}
            <Pressable
              onPress={() => cambiarPreferencia('ocultarMontos', !ocultarMontos)}
              accessibilityRole="button"
              accessibilityLabel={ocultarMontos ? 'Mostrar montos' : 'Ocultar montos'}
              hitSlop={10}
              className="h-11 w-11 items-center justify-center rounded-full bg-celeste-claro"
            >
              <Ionicons
                name={ocultarMontos ? 'eye-outline' : 'eye-off-outline'}
                size={22}
                color={colores.secundario}
              />
            </Pressable>
          </View>
          <BarraAvance avance={avance} />
          <Text style={estilos.gris}>
            {avance}% de {monto(esperado)} esperados este mes
          </Text>
          <View style={estilos.pildoras}>
            <View style={estilos.pildora}>
              <Ionicons name="time-outline" size={22} color={colores.aviso} />
              <View>
                <Text style={estilos.pildoraEtiqueta}>Pendiente</Text>
                <Text style={estilos.pildoraValor}>{monto(resumen?.pendiente ?? 0)}</Text>
              </View>
            </View>
            <Pressable
              onPress={() => router.push('/morosos')}
              accessibilityRole="button"
              accessibilityLabel={`Ver morosos: ${morosos}`}
              style={estilos.pildora}
            >
              <Ionicons name="warning-outline" size={22} color={colores.peligro} />
              <View>
                <Text style={estilos.pildoraEtiqueta}>Morosos</Text>
                <Text style={estilos.pildoraValor}>{morosos} ›</Text>
              </View>
            </Pressable>
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1} style={estilos.accesos}>
        <AccesoRapido
          icono="cash"
          titulo="Cobrar"
          subtitulo="un alquiler"
          onPress={() => router.push('/registrar-pago')}
        />
        {gestiona ? (
          <AccesoRapido
            icono="person-add"
            titulo="Inquilino"
            subtitulo="nuevo contrato"
            onPress={() => router.push('/inquilino-form')}
          />
        ) : (
          <AccesoRapido
            icono="warning"
            titulo="Morosos"
            subtitulo="por cobrar"
            onPress={() => router.push('/morosos')}
          />
        )}
        <AccesoRapido
          icono="document-text"
          titulo="Recibos"
          subtitulo="PDF y WhatsApp"
          onPress={() => router.push('/recibos')}
        />
      </Aparece>
      <Aparece indice={1} style={estilos.accesos}>
        <AccesoRapido
          icono="time"
          titulo="Historial"
          subtitulo="con filtros"
          onPress={() => router.push('/historial')}
        />
        <AccesoRapido
          icono="construct"
          titulo="Reclamos"
          subtitulo="de inquilinos"
          onPress={() => router.push('/reclamos')}
        />
        {verResumen ? (
          <AccesoRapido
            icono="stats-chart"
            titulo="Estadísticas"
            subtitulo="con gráficos"
            onPress={() => router.push('/estadisticas')}
          />
        ) : (
          <AccesoRapido
            icono="star"
            titulo="Favoritos"
            subtitulo="guardados"
            onPress={() => router.push('/favoritos')}
          />
        )}
      </Aparece>

      {sinPropiedades ? (
        <Aparece indice={2}>
          <Aviso
            imagen={vacios.propiedades}
            titulo="¡Bienvenido a AlquiLibre!"
            mensaje={
              gestiona
                ? 'Empieza agregando tu primera propiedad; después le asignas un inquilino y ya puedes cobrar.'
                : 'Tu dueño todavía no cargó propiedades.'
            }
            accion={gestiona ? 'Agregar mi primera propiedad' : undefined}
            iconoAccion="add-circle-outline"
            onAccion={() => router.push('/propiedad-form')}
          />
        </Aparece>
      ) : (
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
              <View style={estilos.grilla}>
                {(
                  [
                    ['receipt', stats.pagosDelMes, 'pagos este mes', 'acento'],
                    ['document-text', stats.recibosEmitidos, 'recibos emitidos', 'oscuro'],
                    ['business', stats.ocupadas, `de ${stats.propiedades} ocupadas`, 'oscuro'],
                    ['alert-circle', morosos, 'morosos', 'acento'],
                  ] as const
                ).map(([icono, valor, etiqueta, variante], i) => (
                  <View key={etiqueta} style={[estilos.dato, i < 2 && estilos.datoArriba]}>
                    <IconoMarca icono={icono} tamano={46} variante={variante} />
                    <View>
                      <Contador valor={valor} style={estilos.datoValor} />
                      <Text style={estilos.gris}>{etiqueta}</Text>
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
                          derecha={<Text style={estilos.montoFila}>{monto(g.monto)}</Text>}
                        />
                      </View>
                    ))
                  )}
                </Hoja>
              </Aparece>
            </View>
          </Grilla>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  filaMarca: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  logo: { width: 56, height: 56, borderRadius: 16 },
  app: { fontSize: 22, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 13.5, color: colores.gris },
  monto: { fontSize: 44, fontWeight: '900', color: colores.tinta, letterSpacing: -1 },
  pildoras: { flexDirection: 'row', gap: espacios.s, marginTop: espacios.xs },
  pildora: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colores.fondo,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  pildoraEtiqueta: { fontSize: 12.5, color: colores.gris },
  pildoraValor: { fontSize: 15, fontWeight: '800', color: colores.tinta },
  accesos: { flexDirection: 'row', gap: espacios.m },
  grilla: { flexDirection: 'row', flexWrap: 'wrap' },
  dato: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.m,
    paddingVertical: espacios.m,
  },
  datoArriba: { borderBottomWidth: 1, borderBottomColor: colores.linea },
  datoValor: { fontSize: 22, fontWeight: '900', color: colores.tinta },
  montoFila: { fontSize: 15, fontWeight: '800', color: colores.tinta },
});
