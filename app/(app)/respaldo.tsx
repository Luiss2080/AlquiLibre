import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, Campo, EncabezadoApp, Grilla, Hoja, IconoMarca, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { exportarDatos, restaurarDatos } from '../../src/db/respaldo';
import { compartirArchivo } from '../../src/lib/compartir';
import { hoyISO } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { leerRespaldo } from '../../src/lib/respaldo';
import { usePermiso } from '../../src/lib/sesion';
import { colores, espacios } from '../../src/ui/tokens';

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

  async function restaurar() {
    const l = leerRespaldo(texto);
    if (!l.ok) return setError(l.error);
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
        <Grilla columnas={3} separacion={espacios.m}>
          {Object.entries(NOMBRES).slice(0, 3).map(([t, n]) => (
            <Hoja key={t} relleno={espacios.l} style={estilos.dato}>
              <Text style={estilos.numero}>{conteo[t] ?? 0}</Text>
              <Text style={estilos.gris}>{n}</Text>
            </Hoja>
          ))}
        </Grilla>
      </Aparece>

      <Aparece indice={1}>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View style={estilos.fila}>
            <IconoMarca icono="cloud-upload" tamano={52} variante="acento" />
            <View style={{ flex: 1 }}>
              <Text style={estilos.titulo}>Crear respaldo</Text>
              <Text style={estilos.gris}>Un archivo con tus propiedades, inquilinos, pagos, reclamos y ajustes. No incluye contraseñas.</Text>
            </View>
          </View>
          <BotonDegradado texto="Crear y compartir respaldo" icono="share-outline" variante="acento" onPress={crear} cargando={trabajando} />
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <TituloSeccion titulo="Restaurar respaldo" subtitulo="Abre el archivo .json, copia todo su texto y pégalo aquí" icono="cloud-download" />
      </Aparece>
      <Aparece indice={3}>
        <Hoja style={{ gap: espacios.m }}>
          <Campo etiqueta="Contenido del respaldo" icono="clipboard-outline" placeholder='{"app":"AlquiLibre", ...}' value={texto} onChangeText={setTexto} multiline error={error} autoCapitalize="none" autoCorrect={false} />
          <BotonContorno texto="Restaurar este respaldo" icono="refresh-outline" onPress={restaurar} />
          <Text style={estilos.nota}>Restaurar reemplaza todos los datos de alquiler de esta cuenta. Las cuentas y contraseñas no cambian.</Text>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  dato: { alignItems: 'center', gap: 2 },
  numero: { fontSize: 26, fontWeight: '900', color: colores.tinta },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  titulo: { fontSize: 17, fontWeight: '800', color: colores.tinta },
  gris: { fontSize: 13, color: colores.gris, lineHeight: 18 },
  nota: { fontSize: 12.5, color: colores.gris, lineHeight: 18 },
});
