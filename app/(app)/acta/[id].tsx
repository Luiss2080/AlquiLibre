import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonContorno,
  BotonDegradado,
  Campo,
  Cargando,
  Chip,
  EncabezadoApp,
  ErrorCarga,
  Hoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from '../../../src/components/ui';
import { abrirActa, agregarFoto, firmarActa, guardarNotaActa, listarFotos, quitarFoto } from '../../../src/db/actas';
import { obtenerInquilino } from '../../../src/db/inquilinos';
import { actaEditable, AMBIENTES, puedeFirmar, TEXTO_ACTA, type Acta, type FotoActa, type TipoActa } from '../../../src/lib/actas';
import { volver } from '../../../src/lib/navegacion';
import { usePermiso } from '../../../src/lib/sesion';
import { useDiseno } from '../../../src/ui/responsive';
import { useColores } from '../../../src/ui/tema';
import { espacios } from '../../../src/ui/tokens';

/** Acta de entrega o de devolución: fotos por ambiente, nota y firma (después no se modifica). */
export default function ActaPantalla() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const colores = useColores();
  const { tablet } = useDiseno();
  const gestiona = usePermiso('gestionarInquilinos');
  const { id, tipo: tipoParam } = useLocalSearchParams<{ id: string; tipo?: string }>();
  const tipo: TipoActa = tipoParam === 'devolucion' ? 'devolucion' : 'entrega';
  const [nombre, setNombre] = useState('');
  const [acta, setActa] = useState<Acta | null>(null);
  const [fotos, setFotos] = useState<FotoActa[]>([]);
  const [nota, setNota] = useState('');
  const [error, setError] = useState(false);
  const [trabajando, setTrabajando] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const inq = await obtenerInquilino(db, Number(id));
      setNombre(inq?.nombre ?? '');
      const a = await abrirActa(db, Number(id), tipo);
      setActa(a);
      setNota(a.nota ?? '');
      setFotos(await listarFotos(db, a.id));
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, id, tipo]);
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const editable = gestiona && actaEditable(acta);
  const encabezado = <EncabezadoApp titulo={TEXTO_ACTA[tipo]} subtitulo={nombre || 'Fotos por ambiente'} onAtras={() => volver(router)} />;

  async function elegir(ambiente: string, origen: 'camara' | 'galeria') {
    if (!acta) return;
    const permiso = origen === 'camara' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      await dialogos.avisar({
        titulo: 'Sin permiso',
        mensaje: origen === 'camara' ? 'Permite usar la cámara para fotografiar el ambiente, o elige una foto de la galería.' : 'Permite el acceso a tus fotos para elegir una imagen.',
        tipo: 'aviso',
      });
      return;
    }
    const opciones: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.3, base64: true };
    const r = origen === 'camara' ? await ImagePicker.launchCameraAsync(opciones) : await ImagePicker.launchImageLibraryAsync(opciones);
    if (r.canceled || !r.assets?.[0]) return;
    const a = r.assets[0];
    // La foto se guarda dentro de la base (data URI): así viaja en el respaldo y no depende de la caché.
    const uri = a.base64 ? `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}` : a.uri;
    try {
      await agregarFoto(db, acta.id, ambiente, uri);
      setFotos(await listarFotos(db, acta.id));
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo guardar la foto', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  function agregar(ambiente: string, texto: string) {
    dialogos.opciones(`Foto de ${texto}`, [
      { icono: 'camera', texto: 'Tomar foto', detalle: 'Con la cámara del teléfono', onPress: () => elegir(ambiente, 'camara') },
      { icono: 'images', texto: 'Elegir de la galería', onPress: () => elegir(ambiente, 'galeria') },
    ]);
  }

  async function quitar(f: FotoActa) {
    const ok = await dialogos.confirmar({ titulo: '¿Quitar esta foto?', mensaje: 'Se borra del acta.', textoAceptar: 'Quitar', peligro: true, icono: 'trash-outline' });
    if (!ok || !acta) return;
    await quitarFoto(db, f.id);
    setFotos(await listarFotos(db, acta.id));
  }

  async function firmar() {
    const motivo = puedeFirmar(acta, fotos.length);
    if (motivo || !acta) {
      await dialogos.avisar({ titulo: 'Todavía no', mensaje: motivo ?? '', tipo: 'aviso' });
      return;
    }
    const ok = await dialogos.confirmar({
      titulo: '¿Firmar el acta?',
      mensaje: 'Después de firmarla no se pueden agregar ni quitar fotos ni cambiar la nota. Revísala con el inquilino.',
      textoAceptar: 'Firmar acta',
      icono: 'create-outline',
    });
    if (!ok) return;
    setTrabajando(true);
    try {
      await guardarNotaActa(db, acta.id, nota);
      await firmarActa(db, acta.id);
      await cargar();
      dialogos.toast({ mensaje: `${TEXTO_ACTA[tipo]} firmada` });
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo firmar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setTrabajando(false);
    }
  }

  async function guardarNota() {
    if (!acta) return;
    await guardarNotaActa(db, acta.id, nota);
    dialogos.toast({ mensaje: 'Nota guardada' });
  }

  if (error) {
    return (
      <Pantalla encabezado={encabezado}>
        <ErrorCarga onReintentar={cargar} />
      </Pantalla>
    );
  }
  if (!acta) {
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando />
      </Pantalla>
    );
  }

  const ancho = '31.5%';
  return (
    <Pantalla
      encabezado={encabezado}
      pie={editable ? <BotonDegradado texto="Firmar acta" icono="create-outline" variante="acento" onPress={firmar} cargando={trabajando} /> : undefined}
    >
      <Aparece>
        <Hoja relleno={espacios.l} style={{ gap: espacios.s }}>
          <View className="flex-row flex-wrap items-center gap-2">
            {acta.firmada ? (
              <Chip tono="exito" icono="lock-closed" texto={`Firmada el ${acta.firmada.slice(0, 10).split('-').reverse().join('/')}`} />
            ) : (
              <Chip tono="aviso" icono="create" texto="Sin firmar" />
            )}
            <Chip tono="info" icono="images" texto={`${fotos.length} ${fotos.length === 1 ? 'foto' : 'fotos'}`} />
          </View>
          <Text className="text-13 leading-18 text-gris">
            {tipo === 'entrega'
              ? 'Fotografía cada ambiente al entregar el inmueble. Al devolverlo, el acta de devolución se compara con esta lado a lado.'
              : 'Fotografía los mismos ambientes al recibir el inmueble de vuelta para compararlos con la entrega.'}
          </Text>
        </Hoja>
      </Aparece>

      {!gestiona && !acta.firmada ? (
        <Aviso icono="lock-closed" titulo="Solo el dueño" mensaje="Las actas las completa y firma el dueño. Podrás verlas cuando estén firmadas." />
      ) : null}

      <View style={tablet ? { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: espacios.l } : { gap: espacios.l }}>
      {AMBIENTES.map((amb, n) => {
        const deAmbiente = fotos.filter((f) => f.ambiente === amb.valor);
        if (!editable && deAmbiente.length === 0) return null;
        return (
          <Aparece key={amb.valor} indice={Math.min(n + 1, 6)} style={{ gap: espacios.m, width: tablet ? '48.8%' : '100%' }}>
            <TituloSeccion titulo={amb.texto} subtitulo={`${deAmbiente.length} ${deAmbiente.length === 1 ? 'foto' : 'fotos'}`} />
            <Hoja relleno={espacios.m}>
              <View className="flex-row flex-wrap gap-2">
                {deAmbiente.map((f) => (
                  <View key={f.id} style={{ width: ancho, aspectRatio: 1 }} accessible accessibilityRole="image" accessibilityLabel={`Foto de ${amb.texto}`}>
                    <Image source={{ uri: f.uri }} style={{ width: '100%', height: '100%', borderRadius: 14 }} resizeMode="cover" accessibilityIgnoresInvertColors />
                    {editable ? (
                      <Pressable
                        onPress={() => quitar(f)}
                        accessibilityRole="button"
                        accessibilityLabel={`Quitar foto de ${amb.texto}`}
                        hitSlop={8}
                        className="absolute right-1 top-1 h-9 w-9 items-center justify-center rounded-full bg-black/55"
                      >
                        <Ionicons name="close" size={18} color={colores.blanco} />
                      </Pressable>
                    ) : null}
                  </View>
                ))}
                {editable ? (
                  <Pressable
                    onPress={() => agregar(amb.valor, amb.texto)}
                    accessibilityRole="button"
                    accessibilityLabel={`Agregar foto de ${amb.texto}`}
                    style={{ width: ancho, aspectRatio: 1 }}
                    className="items-center justify-center gap-1 rounded-icono border-2 border-dashed border-linea bg-fondo"
                  >
                    <Ionicons name={amb.icono} size={26} color={colores.secundario} />
                    <Text className="text-12 font-bold text-enlace">Agregar</Text>
                  </Pressable>
                ) : null}
              </View>
            </Hoja>
          </Aparece>
        );
      })}
      </View>

      <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
        <TituloSeccion titulo="Observaciones" icono="document-text" />
        {editable ? (
          <>
            <Campo etiqueta="Nota del acta" icono="create-outline" value={nota} onChangeText={setNota} multiline placeholder="Ej.: entrega con 2 juegos de llaves" />
            <BotonContorno texto="Guardar nota" icono="save-outline" onPress={guardarNota} />
          </>
        ) : (
          <Text className="text-14 leading-20 text-texto-2">{acta.nota || 'Sin observaciones.'}</Text>
        )}
      </Hoja>
    </Pantalla>
  );
}
