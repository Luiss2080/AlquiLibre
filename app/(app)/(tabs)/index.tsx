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
  ErrorCarga,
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
import { espacios } from '../../../src/ui/tokens';
import { useColores } from '../../../src/ui/tema';

type UltimoPago = Awaited<ReturnType<typeof listarUltimosPagos>>[number];

function textoVencimiento(dias: number) {
  if (dias < 0) return `Venció hace ${-dias} ${dias === -1 ? 'día' : 'días'}`;
  if (dias === 0) return 'Vence hoy';
  return `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}`;
}

/** Barra de avance que se llena con animación al cargar. */
function BarraAvance({ avance }: { avance: number }) {
  const colores = useColores();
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
  const colores = useColores();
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

  const [errorCarga, setErrorCarga] = useState(false);
  const cargar = useCallback(() => {
    const hoy = new Date();
    const fallo = (e: unknown) => {
      console.error(e);
      setErrorCarga(true);
    };
    setErrorCarga(false);
    resumenDelMes(db).then(setResumen).catch(fallo);
    listarUltimosPagos(db, 4).then(setUltimos).catch(fallo);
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
    ).catch(fallo);
    estadisticas(db).then(setStats).catch(fallo);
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
  const pendiente = resumen?.pendiente ?? 0;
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
      {errorCarga ? <ErrorCarga onReintentar={cargar} /> : null}
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View className="flex-row items-center gap-3">
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <View style={{ flex: 1 }}>
              <Text className="text-22 font-black text-tinta">AlquiLibre</Text>
              <Text className="text-13.5 text-gris">
                {verResumen ? 'Cobrado' : 'Falta cobrar'} en {nombreMes(ahora)}
              </Text>
            </View>
          </View>
          <View className="min-h-14 flex-row items-center justify-between gap-3">
            {resumen === null ? (
              <Esqueleto ancho="60%" alto={44} radio={12} />
            ) : ocultarMontos ? (
              <Text
                className="text-44 font-black text-tinta tracking-[-1px]"
                accessibilityLabel="Monto oculto"
              >
                Bs •••
              </Text>
            ) : verResumen ? (
              <Contador
                valor={cobrado}
                formato={formatearMontoCorto}
                className="text-44 font-black text-tinta tracking-[-1px]"
                accessibilityLabel={`Cobrado: ${formatearMontoCorto(cobrado)} de ${formatearMontoCorto(esperado)}`}
              />
            ) : (
              // El encargado no ve los ingresos del dueño: ve lo que le falta cobrar.
              <Contador
                valor={pendiente}
                formato={formatearMontoCorto}
                className="text-44 font-black text-tinta tracking-[-1px]"
                accessibilityLabel={`Falta cobrar: ${formatearMontoCorto(pendiente)}`}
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
          <Text className="text-13.5 text-gris">
            {verResumen
              ? `${avance}% de ${monto(esperado)} esperados este mes`
              : `${avance}% de los alquileres del mes ya cobrado`}
          </Text>
          <View className="flex-row gap-2 mt-1">
            <View className="flex-1 flex-row items-center gap-2.5 bg-fondo rounded-pildora py-2.5 px-3.5">
              <Ionicons name={verResumen ? 'time-outline' : 'pie-chart-outline'} size={22} color={colores.aviso} />
              <View>
                <Text className="text-12.5 text-gris">{verResumen ? 'Pendiente' : 'Avance'}</Text>
                <Text className="text-15 font-extrabold text-tinta">
                  {verResumen ? monto(pendiente) : `${avance}%`}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => router.push('/morosos')}
              accessibilityRole="button"
              accessibilityLabel={`Ver morosos: ${morosos}`}
              className="flex-1 flex-row items-center gap-2.5 bg-fondo rounded-pildora py-2.5 px-3.5"
            >
              <Ionicons name="warning-outline" size={22} color={colores.peligro} />
              <View>
                <Text className="text-12.5 text-gris">Morosos</Text>
                <Text className="text-15 font-extrabold text-tinta">{morosos} ›</Text>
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
                            <Text className="text-15 font-extrabold text-tinta">
                              {monto(g.monto)}
                            </Text>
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
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  logo: { width: 56, height: 56, borderRadius: 16 },
  accesos: { flexDirection: 'row', gap: espacios.m },
});
