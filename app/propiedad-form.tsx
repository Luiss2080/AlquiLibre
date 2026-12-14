import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { Boton } from '../src/components/Boton';
import { Campo } from '../src/components/Campo';
import { actualizarPropiedad, crearPropiedad, eliminarPropiedad, obtenerPropiedad } from '../src/db/propiedades';
import type { NuevoPropiedad } from '../src/db/tipos';
import { confirmar } from '../src/lib/confirmar';
import { validarPropiedad, type Errores } from '../src/lib/validacion';

export default function FormularioPropiedad() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = id ? Number(id) : null;
  const [nombre, setNombre] = useState('');
  const [direccion, setDireccion] = useState('');
  const [monto, setMonto] = useState('');
  const [errores, setErrores] = useState<Errores<NuevoPropiedad>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (editando === null) return;
    obtenerPropiedad(db, editando).then((p) => {
      if (!p) return;
      setNombre(p.nombre);
      setDireccion(p.direccion ?? '');
      setMonto(String(p.monto_mensual));
    });
  }, [db, editando]);

  async function guardar() {
    const r = validarPropiedad({ nombre, direccion, monto_mensual: monto });
    if (!r.ok) return setErrores(r.errores);
    setErrores({});
    setGuardando(true);
    try {
      if (editando === null) await crearPropiedad(db, r.datos);
      else await actualizarPropiedad(db, editando, r.datos);
      router.back();
    } catch {
      Alert.alert('Error', 'No se pudo guardar. Inténtalo de nuevo');
    } finally {
      setGuardando(false);
    }
  }

  function borrar() {
    confirmar(`¿Borrar «${nombre}»?`, 'No se puede deshacer', 'Borrar', async () => {
      try {
        await eliminarPropiedad(db, editando!);
        router.dismissAll();
      } catch (e) {
        Alert.alert('No se puede borrar', e instanceof Error ? e.message : 'Inténtalo de nuevo');
      }
    });
  }

  return (
    <KeyboardAvoidingView className="flex-1 bg-surface" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: editando === null ? 'Nueva propiedad' : 'Editar propiedad' }} />
      <ScrollView contentContainerClassName="p-4 gap-4" keyboardShouldPersistTaps="handled">
        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Depto 3B" error={errores.nombre} />
        <Campo etiqueta="Dirección (opcional)" value={direccion} onChangeText={setDireccion} placeholder="Calle y número" error={errores.direccion} />
        <Campo etiqueta="Alquiler mensual (Bs)" value={monto} onChangeText={setMonto} keyboardType="decimal-pad" placeholder="1500" error={errores.monto_mensual} />
        <View className="gap-3 mt-2">
          <Boton texto={guardando ? 'Guardando…' : 'Guardar'} onPress={guardar} deshabilitado={guardando} />
          {editando !== null ? <Boton texto="Borrar propiedad" variante="peligro" onPress={borrar} /> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
