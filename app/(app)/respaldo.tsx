import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, Campo, EncabezadoApp, Hoja, IconoMarca, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { exportarDatos, restaurarDatos } from '../../src/db/respaldo';
import { elegirArchivoTexto } from '../../src/lib/archivo';
import { compartirArchivo } from '../../src/lib/compartir';
import { hoyISO } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { leerRespaldo } from '../../src/lib/respaldo';
import { usePermiso } from '../../src/lib/sesion';
import { espacios } from '../../src/ui/tokens';

const NOMBRES: Record<string, string> = { propiedades: 'Propiedades', inquilinos: 'Inquilinos', pagos: 'Pagos', reclamos: 'Reclamos', favoritos: 'Favoritos' };

export default function RespaldoPantalla() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const puede = usePermiso('exportar');
  const [conteo, setConteo] = useState<Record<string, number>>({});
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const [trabajando, setTrabajando] = useState(false);

  const contar = useCallback(async () => {
    const r = await exportarDatos(db);
    setConteo(Object.fromEntries(Object.entries(r.tablas).map(([t, f]) => [t, f.length])));
  }, [db]);
  useFocusEffect(
    useCallback(() => {
      contar();
    }, [contar]),
  );

  async function crear() {
    setTrabajando(true);
    try {
      const r = await exportarDatos(db);
      const ok = await compartirArchivo(`alquilibre-respaldo-${hoyISO()}.json`, JSON.stringify(r), 'application/json', 'Respaldo de AlquiLibre');
      if (ok) dialogos.toast({ mensaje: 'Respaldo creado. Guárdalo en un lugar seguro.' });
      else await dialogos.avisar({ titulo: 'No disponible', mensaje: 'Este teléfono no permite compartir archivos.', tipo: 'aviso' });
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo crear el respaldo', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setTrabajando(false);
    }
  }

  /** Restaura desde el texto de un respaldo (elegido como archivo o pegado). */
  async function restaurar(contenido: string, origen: 'archivo' | 'texto') {
    const l = leerRespaldo(contenido);
    if (!l.ok) {
      if (origen === 'texto') return setError(l.error);
      await dialogos.avisar({ titulo: 'Ese archivo no sirve', mensaje: l.error, tipo: 'error' });
      return;
    }
    setError('');
    const detalle = Object.entries(NOMBRES)
      .map(([t, n]) => `${n}: ${l.resumen[t] ?? 0}`)
      .join(' · ');
    const ok = await dialogos.confirmar({
      titulo: '¿Reemplazar todos tus datos?',
      mensaje: `Se borra lo que hay ahora en este teléfono y se carga el respaldo. ${detalle}`,
      peligro: true,
      textoAceptar: 'Restaurar',
      icono: 'cloud-download-outline',
    });
    if (!ok) return;
    setTrabajando(true);
    try {
      await restaurarDatos(db, l.respaldo);
      await reprogramarAvisos(db).catch(() => 0);
      setTexto('');
      await contar();
      await dialogos.avisar({ titulo: 'Datos restaurados', mensaje: 'Ya tienes en este teléfono todo lo del respaldo.', tipo: 'exito' });
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo restaurar', mensaje: 'El respaldo tiene datos incompletos. No se cambió nada.', tipo: 'error' });
    } finally {
      setTrabajando(false);
    }
  }

  async function elegirArchivo() {
    try {
      const a = await elegirArchivoTexto();
      if (a) await restaurar(a.texto, 'archivo');
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo abrir el archivo', mensaje: 'Prueba de nuevo o pega su texto más abajo.', tipo: 'error' });
    }
  }

  const encabezado = <EncabezadoApp titulo="Respaldo" subtitulo="Guarda o recupera tus datos" onAtras={() => volver(router)} />;
  if (!puede) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso icono="lock-closed" titulo="Solo el dueño" mensaje="El respaldo de los datos lo hace el dueño de las propiedades." />
      </Pantalla>
    );
  }

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <View className="flex-row gap-3">
          {Object.entries(NOMBRES).slice(0, 3).map(([t, n]) => (
            <View key={t} className="flex-1 items-center gap-0.5 rounded-tarjeta bg-white p-4 shadow-hoja">
              <Text className="text-2xl font-black text-tinta">{conteo[t] ?? 0}</Text>
              <Text className="text-[13px] text-gris">{n}</Text>
            </View>
          ))}
        </View>
      </Aparece>

      <Aparece indice={1}>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View className="flex-row items-center gap-3">
            <IconoMarca icono="cloud-upload" tamano={52} variante="acento" />
            <View className="flex-1">
              <Text className="text-[17px] font-extrabold text-tinta">Crear respaldo</Text>
              <Text className="text-[13px] leading-[18px] text-gris">Un archivo con tus propiedades, inquilinos, pagos, reclamos y ajustes. No incluye contraseñas.</Text>
            </View>
          </View>
          <BotonDegradado texto="Crear y compartir respaldo" icono="share-outline" variante="acento" onPress={crear} cargando={trabajando} />
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <TituloSeccion titulo="Restaurar respaldo" subtitulo="Elige el archivo .json que creaste antes" icono="cloud-download" />
      </Aparece>
      <Aparece indice={3}>
        <Hoja style={{ gap: espacios.m }}>
          <BotonDegradado texto="Elegir archivo de respaldo" icono="folder-open-outline" onPress={elegirArchivo} cargando={trabajando} />
          <Text className="text-nota text-gris">Restaurar reemplaza todos los datos de alquiler de esta cuenta. Las cuentas y contraseñas no cambian.</Text>
        </Hoja>
      </Aparece>
      <Aparece indice={4}>
        <Hoja style={{ gap: espacios.m }}>
          <View className="flex-row items-center gap-3">
            <IconoMarca icono="clipboard" tamano={44} variante="oscuro" />
            <View className="flex-1">
              <Text className="text-[15px] font-extrabold text-tinta">¿No encuentras el archivo?</Text>
              <Text className="text-[13px] leading-[18px] text-gris">Ábrelo en otra app, copia todo su texto y pégalo aquí.</Text>
            </View>
          </View>
          <Campo etiqueta="Contenido del respaldo" icono="clipboard-outline" placeholder='{"app":"AlquiLibre", ...}' value={texto} onChangeText={setTexto} multiline error={error} autoCapitalize="none" autoCorrect={false} />
          <BotonContorno texto="Restaurar este texto" icono="refresh-outline" onPress={() => restaurar(texto, 'texto')} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
