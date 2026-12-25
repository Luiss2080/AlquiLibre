import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl } from 'react-native';

import { AccesosInicio } from '../../../src/components/inicio/AccesosInicio';
import { PanelesInicio, type UltimoPago } from '../../../src/components/inicio/PanelesInicio';
import { TarjetaResumen } from '../../../src/components/inicio/TarjetaResumen';
import {
  Aparece,
  AvatarCuenta,
  Aviso,
  BotonRedondo,
  EncabezadoApp,
  ErrorCarga,
  Pantalla,
  Pulsa,
  useDialogos,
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
import { saludoPorHora } from '../../../src/lib/saludo';
import { usePreferencias } from '../../../src/lib/preferencias';
import { cerrarSesion, usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { useColores } from '../../../src/ui/tema';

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
      <TarjetaResumen
        cargado={resumen !== null}
        verResumen={verResumen}
        ocultarMontos={ocultarMontos}
        cobrado={cobrado}
        esperado={esperado}
        pendiente={pendiente}
        morosos={morosos}
        avance={avance}
        monto={monto}
      />

      <AccesosInicio gestiona={gestiona} verResumen={verResumen} />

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
        <PanelesInicio
          stats={stats}
          morosos={morosos}
          avance={avance}
          verResumen={verResumen}
          vencimientos={vencimientos}
          ultimos={ultimos}
          monto={monto}
        />
      )}
    </Pantalla>
  );
}
