import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Linking, Switch, Text, View } from 'react-native';

import {
  Aparece,
  AvatarCuenta,
  BotonContorno,
  BotonDegradado,
  Campo,
  Chip,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../../../src/components/ui';
import {
  avisosActivos,
  CLAVE_AVISOS,
  CLAVE_PLANTILLA,
  guardarAjuste,
  leerPlantilla,
} from '../../../src/db/ajustes';
import { aplicarPlantilla, PLANTILLA_POR_DEFECTO } from '../../../src/lib/avisos';
import {
  estadoPermiso,
  pedirPermiso,
  reprogramarAvisos,
  type EstadoPermiso,
} from '../../../src/lib/notificaciones';
import { etiquetaRol } from '../../../src/lib/roles';
import { cerrarSesion, usePermiso, useSesion } from '../../../src/lib/sesion';
import { espacios } from '../../../src/ui/tokens';
import { useColores } from '../../../src/ui/tema';

const TEXTO_PERMISO: Record<EstadoPermiso, string> = {
  concedido: 'Permiso concedido: recibirás avisos de cobro y de vencimiento.',
  pendiente: 'Aún no diste permiso para las notificaciones.',
  denegado:
    'Las notificaciones están bloqueadas. Actívalas en Ajustes del teléfono › Aplicaciones › AlquiLibre › Notificaciones.',
};

export default function Ajustes() {
  const colores = useColores();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const editaPlantilla = usePermiso('editarPlantilla');
  const gestionaEquipo = usePermiso('gestionarEquipo');
  const datosRecibo = usePermiso('datosRecibo');
  const verResumen = usePermiso('verResumen');
  const [permiso, setPermiso] = useState<EstadoPermiso>('pendiente');
  const [activos, setActivos] = useState(true);
  const [plantilla, setPlantilla] = useState(PLANTILLA_POR_DEFECTO);
  const [guardada, setGuardada] = useState(PLANTILLA_POR_DEFECTO);
  const [errorPlantilla, setErrorPlantilla] = useState('');
  const [programados, setProgramados] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      estadoPermiso()
        .then(setPermiso)
        .catch(() => setPermiso('denegado'));
      avisosActivos(db).then(setActivos);
      leerPlantilla(db).then((p) => {
        setPlantilla(p);
        setGuardada(p);
      });
    }, [db]),
  );

  async function pedir() {
    const p = await pedirPermiso().catch(() => 'denegado' as const);
    setPermiso(p);
    if (p === 'concedido') setProgramados(await reprogramarAvisos(db));
    else if (p === 'denegado') Linking.openSettings().catch(() => undefined);
  }

  async function alternar(valor: boolean) {
    setActivos(valor);
    await guardarAjuste(db, CLAVE_AVISOS, valor ? '1' : '0');
    setProgramados(await reprogramarAvisos(db));
  }

  async function guardarPlantilla() {
    if (!plantilla.trim()) return setErrorPlantilla('Completa este campo');
    setErrorPlantilla('');
    await guardarAjuste(db, CLAVE_PLANTILLA, plantilla.trim());
    setGuardada(plantilla.trim());
    await dialogos.avisar({
      titulo: 'Guardado',
      mensaje: 'Se usará al cobrar por WhatsApp.',
      tipo: 'exito',
    });
  }

  async function salir() {
    const ok = await dialogos.confirmar({
      titulo: '¿Cerrar sesión?',
      mensaje: 'Tus datos quedan guardados en este teléfono.',
      icono: 'log-out-outline',
    });
    if (ok) await cerrarSesion();
  }

  const vista = aplicarPlantilla(plantilla, {
    nombre: 'Carla',
    propiedad: 'Depto 3B',
    saldo: 'Bs 500,00',
  });

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          izquierda={<AvatarCuenta nombre={sesion?.nombre ?? '?'} tamano={52} claro />}
          antetitulo="Ajustes"
          titulo={sesion?.nombre ?? ''}
          subtitulo={sesion ? `@${sesion.usuario} · ${etiquetaRol(sesion.rol)}` : undefined}
        />
      }
    >
      <Aparece>
        <Hoja relleno={espacios.m}>
          <OpcionHoja
            icono="person-circle"
            texto="Mi perfil"
            detalle="Foto, color del avatar y nombre"
            onPress={() => router.push('/perfil')}
          />
          <Separador />
          <OpcionHoja
            icono="options"
            texto="Preferencias"
            detalle="Ocultar montos, animaciones y seguridad"
            onPress={() => router.push('/preferencias')}
          />
          <Separador />
          <OpcionHoja
            icono="key"
            texto="Cambiar contraseña"
            detalle="Pide la actual por seguridad"
            onPress={() => router.push('/cambiar-clave')}
          />
          {gestionaEquipo ? (
            <>
              <Separador />
              <OpcionHoja
                icono="people"
                texto="Equipo"
                detalle="Encargados de cobro que usan este teléfono"
                onPress={() => router.push('/equipo')}
              />
            </>
          ) : null}
          {datosRecibo ? (
            <>
              <Separador />
              <OpcionHoja
                icono="id-card"
                texto="Datos para el recibo"
                detalle="Tu nombre, CI y teléfono en cada PDF"
                onPress={() => router.push('/datos-recibo')}
              />
            </>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion
          titulo="Avisos"
          subtitulo="Día de cobro · contratos a 30 y 7 días"
          icono="notifications"
        />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-15 font-bold text-tinta flex-1">
              Recordatorios en el teléfono
            </Text>
            <Switch
              value={activos}
              onValueChange={alternar}
              accessibilityLabel="Activar avisos"
              trackColor={{ true: colores.acento, false: colores.linea }}
              thumbColor={colores.blanco}
            />
          </View>
          <View className="flex-row items-center justify-between gap-2">
            <Chip
              tono={
                permiso === 'concedido' ? 'exito' : permiso === 'denegado' ? 'peligro' : 'aviso'
              }
              texto={
                permiso === 'concedido'
                  ? 'Permitidas'
                  : permiso === 'denegado'
                    ? 'Bloqueadas'
                    : 'Sin permiso'
              }
            />
            {programados !== null ? (
              <Text className="text-13 text-gris leading-18">
                {programados} avisos programados
              </Text>
            ) : null}
          </View>
          <Text className="text-13 text-gris leading-18">{TEXTO_PERMISO[permiso]}</Text>
          {permiso !== 'concedido' ? (
            <BotonContorno
              texto={
                permiso === 'denegado' ? 'Abrir ajustes del teléfono' : 'Permitir notificaciones'
              }
              icono="notifications-outline"
              onPress={pedir}
            />
          ) : null}
        </Hoja>
      </Aparece>

      {editaPlantilla ? (
        <>
          <Aparece indice={3}>
            <TituloSeccion
              titulo="Mensaje de cobro"
              subtitulo="Usa {nombre}, {propiedad} y {saldo}"
              icono="chatbubble-ellipses"
            />
          </Aparece>
          <Aparece indice={4}>
            <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
              <Campo
                etiqueta="Mensaje por WhatsApp"
                icono="logo-whatsapp"
                value={plantilla}
                onChangeText={setPlantilla}
                multiline
                error={errorPlantilla}
              />
              <View className="bg-exito-suave rounded-boton p-3 gap-1">
                <Text className="text-12 font-extrabold text-acento-oscuro">Vista previa</Text>
                <Text className="text-14 text-acento-oscuro leading-19">{vista}</Text>
              </View>
              <BotonDegradado
                texto="Guardar mensaje"
                icono="save-outline"
                onPress={guardarPlantilla}
                deshabilitado={plantilla.trim() === guardada}
              />
              <BotonContorno
                texto="Restablecer el mensaje original"
                onPress={() => setPlantilla(PLANTILLA_POR_DEFECTO)}
              />
            </Hoja>
          </Aparece>
        </>
      ) : null}

      <Aparece indice={5}>
        <TituloSeccion titulo="Herramientas" subtitulo="Todo lo de tus alquileres" icono="apps" />
      </Aparece>
      <Aparece indice={6}>
        <Hoja relleno={espacios.m}>
          {verResumen ? (
            <>
              <OpcionHoja
                icono="stats-chart"
                variante="acento"
                texto="Estadísticas"
                detalle="Gráficos de cobranza, ocupación y morosidad"
                onPress={() => router.push('/estadisticas')}
              />
              <Separador />
              <OpcionHoja
                icono="bar-chart"
                variante="acento"
                texto="Resumen mensual"
                detalle="Cobrado vs. esperado y exportar a CSV"
                onPress={() => router.push('/resumen-mensual')}
              />
              <Separador />
            </>
          ) : null}
          <OpcionHoja
            icono="time"
            variante="acento"
            texto="Historial de pagos"
            detalle="Con filtros, orden y búsqueda"
            onPress={() => router.push('/historial')}
          />
          <Separador />
          <OpcionHoja
            icono="document-text"
            variante="acento"
            texto="Recibos"
            detalle="Todos los recibos emitidos"
            onPress={() => router.push('/recibos')}
          />
          <Separador />
          <OpcionHoja
            icono="star"
            variante="acento"
            texto="Favoritos"
            detalle="Propiedades e inquilinos guardados"
            onPress={() => router.push('/favoritos')}
          />
          <Separador />
          <OpcionHoja
            icono="construct"
            variante="acento"
            texto="Reclamos"
            detalle="Pedidos de tus inquilinos y su estado"
            onPress={() => router.push('/reclamos')}
          />
          {verResumen ? (
            <>
              <Separador />
              <OpcionHoja
                icono="cloud-upload"
                variante="acento"
                texto="Respaldo"
                detalle="Guardar o recuperar tus datos"
                onPress={() => router.push('/respaldo')}
              />
            </>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={7}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja
            icono="help-buoy"
            texto="Ayuda"
            detalle="Preguntas frecuentes y soporte"
            onPress={() => router.push('/ayuda')}
          />
          <Separador />
          <OpcionHoja
            icono="information-circle"
            texto="Acerca de AlquiLibre"
            detalle="Versión, términos y privacidad"
            onPress={() => router.push('/acerca')}
          />
        </Hoja>
      </Aparece>

      <BotonContorno texto="Cerrar sesión" icono="log-out-outline" peligro onPress={salir} />
    </Pantalla>
  );
}
