import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Aparece,
  Avatar,
  BotonContorno,
  BotonDegradado,
  Campo,
  EncabezadoApp,
  FilaDato,
  Hoja,
  Pantalla,
  Pulsa,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import { cambiarNombre } from '../../src/db/cuentas';
import { volver } from '../../src/lib/navegacion';
import { actualizarPerfil, COLORES_AVATAR, usePerfil } from '../../src/lib/perfil';
import { etiquetaRol } from '../../src/lib/roles';
import { abrirSesion, useSesion } from '../../src/lib/sesion';
import { colores, espacios } from '../../src/ui/tokens';
import { useColores } from '../../src/ui/tema';

/** Tope de la foto guardada (en caracteres base64, unos 700 KB). */
const MAXIMO_FOTO = 950_000;

export default function PerfilPantalla() {
  const colores = useColores();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const perfil = usePerfil();
  const [nombre, setNombre] = useState(sesion?.nombre ?? '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  if (!sesion) return null;

  async function elegirFoto() {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permiso.granted) {
      await dialogos.avisar({
        titulo: 'Sin permiso',
        mensaje: 'Permite el acceso a tus fotos para elegir una imagen de perfil.',
        tipo: 'aviso',
      });
      return;
    }
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.4,
      base64: true,
    });
    if (r.canceled || !r.assets[0]) return;
    const a = r.assets[0];
    const foto = a.base64 ? `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}` : a.uri;
    if (foto.length > MAXIMO_FOTO) {
      await dialogos.avisar({
        titulo: 'Foto muy pesada',
        mensaje: 'Elige una foto más liviana o recórtala.',
        tipo: 'aviso',
      });
      return;
    }
    await actualizarPerfil(sesion!.cuentaId, { ...perfil, foto });
    dialogos.toast({ mensaje: 'Foto de perfil actualizada' });
  }

  async function quitarFoto() {
    const antes = perfil;
    await actualizarPerfil(sesion!.cuentaId, { ...perfil, foto: null });
    dialogos.toast({
      mensaje: 'Foto quitada',
      tipo: 'info',
      accion: { texto: 'Deshacer', alPresionar: () => actualizarPerfil(sesion!.cuentaId, antes) },
    });
  }

  async function elegirColor(color: string) {
    await actualizarPerfil(sesion!.cuentaId, { ...perfil, color });
  }

  async function guardarNombre() {
    setError('');
    setGuardando(true);
    try {
      await cambiarNombre(sesion!.cuentaId, nombre);
      abrirSesion({
        ...sesion!,
        nombre: nombre.trim(),
        titular: sesion!.rol === 'duenio' ? nombre.trim() : sesion!.titular,
      });
      dialogos.toast({ mensaje: 'Nombre actualizado' });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Mi perfil"
          subtitulo={`@${sesion.usuario}`}
          onAtras={() => volver(router)}
          solape={60}
        />
      }
      solape={60}
    >
      <Aparece>
        <Hoja acento relleno={espacios.xl} className="items-center gap-2">
          <View>
            <Avatar
              nombre={nombre || sesion.nombre}
              tamano={112}
              foto={perfil.foto}
              color={perfil.color}
            />
            <Pulsa
              onPress={elegirFoto}
              accessibilityLabel="Cambiar foto de perfil"
              style={estilos.camara}
            >
              <Ionicons name="camera" size={20} color={colores.blanco} />
            </Pulsa>
          </View>
          <Text className="text-22 font-black text-tinta mt-2">{sesion.nombre}</Text>
          <Text className="text-13.5 text-gris">
            {etiquetaRol(sesion.rol)}
            {sesion.rol === 'encargado' ? ` de ${sesion.titular}` : ''}
          </Text>
          <View className="flex-row gap-3 self-stretch mt-2">
            <BotonContorno
              texto="Elegir foto"
              icono="image-outline"
              onPress={elegirFoto}
              style={{ flex: 1 }}
            />
            {perfil.foto ? (
              <BotonContorno
                texto="Quitar foto"
                icono="trash-outline"
                peligro
                onPress={quitarFoto}
                style={{ flex: 1 }}
              />
            ) : null}
          </View>
        </Hoja>
      </Aparece>

      {!perfil.foto ? (
        <>
          <Aparece indice={1}>
            <TituloSeccion titulo="Color del avatar" subtitulo="Se usa cuando no tienes foto" />
          </Aparece>
          <Aparece indice={2}>
            <Hoja>
              <View
                className="flex-row flex-wrap gap-3 justify-center"
                accessibilityRole="radiogroup"
                accessibilityLabel="Color del avatar"
              >
                {COLORES_AVATAR.map((c) => {
                  const activo = (perfil.color ?? '') === c;
                  return (
                    <Pulsa
                      key={c}
                      onPress={() => elegirColor(c)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: activo }}
                      accessibilityLabel={`Color ${c}`}
                      style={[estilos.color, { backgroundColor: c, borderWidth: 1, borderColor: colores.linea }, activo && estilos.colorActivo]}
                    >
                      {activo ? (
                        <Ionicons name="checkmark" size={20} color={colores.blanco} />
                      ) : (
                        <View />
                      )}
                    </Pulsa>
                  );
                })}
              </View>
            </Hoja>
          </Aparece>
        </>
      ) : null}

      <Aparece indice={3}>
        <TituloSeccion titulo="Tus datos" />
      </Aparece>
      <Aparece indice={4}>
        <Hoja style={{ gap: espacios.l }}>
          <Campo
            etiqueta="Nombre visible"
            icono="person-outline"
            value={nombre}
            onChangeText={setNombre}
            error={error}
            maxLength={60}
            onSubmitEditing={guardarNombre}
          />
          <BotonDegradado
            texto="Guardar nombre"
            icono="save-outline"
            onPress={guardarNombre}
            cargando={guardando}
            deshabilitado={nombre.trim() === sesion.nombre}
          />
          <View>
            <FilaDato etiqueta="Usuario para entrar" valor={`@${sesion.usuario}`} />
            <FilaDato etiqueta="Rol" valor={etiquetaRol(sesion.rol)} separador={false} />
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={5}>
        <BotonContorno
          texto="Cambiar contraseña"
          icono="key-outline"
          onPress={() => router.push('/cambiar-clave')}
        />
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  camara: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colores.secundario,
    borderWidth: 3,
    borderColor: colores.blanco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  color: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorActivo: {
    borderWidth: 3,
    borderColor: colores.blanco,
    shadowColor: '#0F172A',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
});
