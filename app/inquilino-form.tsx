import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { Boton } from '../src/components/Boton';
import { Campo } from '../src/components/Campo';
import { actualizarInquilino, crearInquilino, obtenerInquilino } from '../src/db/inquilinos';
import type { NuevoInquilino } from '../src/db/tipos';
import { reprogramarAvisos } from '../src/lib/notificaciones';
import { hoyISO } from '../src/lib/format';
import { validarInquilino, type Errores } from '../src/lib/validacion';

export default function FormularioInquilino() {
  const db = useSQLiteContext();
  const router = useRouter();
  const params = useLocalSearchParams<{ propiedadId?: string; id?: string }>();
  const editando = params.id ? Number(params.id) : null;
  const [propiedadId, setPropiedadId] = useState<number | null>(params.propiedadId ? Number(params.propiedadId) : null);
  const [f, setF] = useState({ nombre: '', telefono: '', dia_cobro: '1', fecha_ingreso: hoyISO(), garantia: '', fin_contrato: '' });
  const [errores, setErrores] = useState<Errores<NuevoInquilino>>({});
  const [guardando, setGuardando] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (editando === null) return;
    obtenerInquilino(db, editando).then((i) => {
      if (!i) return;
      setPropiedadId(i.propiedad_id);
      setF({
        nombre: i.nombre,
        telefono: i.telefono ?? '',
        dia_cobro: String(i.dia_cobro),
        fecha_ingreso: i.fecha_ingreso ?? '',
        garantia: i.garantia ? String(i.garantia) : '',
        fin_contrato: i.fin_contrato ?? '',
      });
    });
  }, [db, editando]);

  async function guardar() {
    const r = validarInquilino(f, propiedadId);
    if (!r.ok) return setErrores(r.errores);
    setErrores({});
    setGuardando(true);
    try {
      if (editando === null) await crearInquilino(db, r.datos);
      else await actualizarInquilino(db, editando, r.datos);
      await reprogramarAvisos(db);
      router.back();
    } catch (e) {
      Alert.alert('No se pudo guardar', e instanceof Error && e.message.startsWith('La propiedad') ? e.message : 'Inténtalo de nuevo');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1 bg-surface" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: editando === null ? 'Nuevo inquilino' : 'Editar inquilino' }} />
      <ScrollView contentContainerClassName="p-4 gap-4" keyboardShouldPersistTaps="handled">
        <Campo etiqueta="Nombre" value={f.nombre} onChangeText={set('nombre')} placeholder="Juan Pérez" error={errores.nombre} />
        <Campo etiqueta="Teléfono (opcional)" value={f.telefono} onChangeText={set('telefono')} keyboardType="phone-pad" placeholder="71234567" error={errores.telefono} />
        <Campo etiqueta="Día de cobro (1 a 31)" value={f.dia_cobro} onChangeText={set('dia_cobro')} keyboardType="number-pad" error={errores.dia_cobro} />
        <Campo etiqueta="Fecha de ingreso (AAAA-MM-DD)" value={f.fecha_ingreso} onChangeText={set('fecha_ingreso')} placeholder="2026-01-10" error={errores.fecha_ingreso} />
        <Campo etiqueta="Fin de contrato (opcional, AAAA-MM-DD)" value={f.fin_contrato} onChangeText={set('fin_contrato')} placeholder="Dejar vacío si es indefinido" error={errores.fin_contrato} />
        <Campo etiqueta="Garantía (Bs, opcional)" value={f.garantia} onChangeText={set('garantia')} keyboardType="decimal-pad" placeholder="0" error={errores.garantia} />
        <View className="mt-2">
          <Boton texto={guardando ? 'Guardando…' : 'Guardar'} onPress={guardar} deshabilitado={guardando} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
