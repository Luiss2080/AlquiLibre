import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';

import { Boton } from '../../src/components/Boton';
import { Cabecera } from '../../src/components/Cabecera';
import { Tarjeta } from '../../src/components/Tarjeta';
import { avisosActivos, CLAVE_AVISOS, CLAVE_PLANTILLA, guardarAjuste, leerPlantilla } from '../../src/db/ajustes';
import { cerrarSesionLocal } from '../../src/estado-bloqueo';
import { aplicarPlantilla, PLANTILLA_POR_DEFECTO } from '../../src/lib/avisos';
import { recordarSesion } from '../../src/lib/cuenta';
import { estadoPermiso, pedirPermiso, reprogramarAvisos, type EstadoPermiso } from '../../src/lib/notificaciones';
import { colores } from '../../src/theme';

const TEXTO_PERMISO: Record<EstadoPermiso, string> = {
  concedido: 'Permiso concedido: recibirás avisos de cobro y de vencimiento.',
  pendiente: 'Aún no diste permiso para las notificaciones.',
  denegado: 'Las notificaciones están bloqueadas. Actívalas en Ajustes del teléfono > Aplicaciones > AlquiLibre > Notificaciones.',
};

export default function Ajustes() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [permiso, setPermiso] = useState<EstadoPermiso>('pendiente');
  const [activos, setActivos] = useState(true);
  const [plantilla, setPlantilla] = useState(PLANTILLA_POR_DEFECTO);
  const [programados, setProgramados] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      estadoPermiso().then(setPermiso).catch(() => setPermiso('denegado'));
      avisosActivos(db).then(setActivos);
      leerPlantilla(db).then(setPlantilla);
    }, [db]),
  );

  async function pedir() {
    const p = await pedirPermiso().catch(() => 'denegado' as const);
    setPermiso(p);
    if (p === 'concedido') setProgramados(await reprogramarAvisos(db));
    else if (p === 'denegado') Linking.openSettings();
  }

  async function alternar(valor: boolean) {
    setActivos(valor);
    await guardarAjuste(db, CLAVE_AVISOS, valor ? '1' : '0');
    setProgramados(await reprogramarAvisos(db));
  }

  async function guardarPlantilla() {
    if (!plantilla.trim()) return Alert.alert('Completa este campo', 'El mensaje no puede estar vacío');
    await guardarAjuste(db, CLAVE_PLANTILLA, plantilla.trim());
    Alert.alert('Guardado', 'Se usará al cobrar por WhatsApp');
  }

  async function salir() {
    await recordarSesion(false, '');
    cerrarSesionLocal();
    router.replace('/bloqueo');
  }

  const vista = aplicarPlantilla(plantilla, { nombre: 'Juan', propiedad: 'Depto 3B', saldo: 'Bs 500' });

  return (
    <View className="flex-1 bg-surface">
      <Cabecera titulo="Ajustes" subtitulo="Avisos, mensajes y cuenta" />
      <ScrollView contentContainerClassName="p-4 gap-4 pb-40" keyboardShouldPersistTaps="handled">
        <Tarjeta className="gap-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2 flex-1">
              <Ionicons name="notifications" size={22} color={colores.secundario} />
              <View className="flex-1">
                <Text className="text-ink font-bold text-base">Avisos de cobro y vencimiento</Text>
                <Text className="text-slate-500 text-xs">Cobro: día de cobro · Contrato: 30 y 7 días antes</Text>
              </View>
            </View>
            <Switch value={activos} onValueChange={alternar} accessibilityLabel="Activar avisos" trackColor={{ true: colores.secundario }} />
          </View>
          <Text className="text-slate-500 text-sm">{TEXTO_PERMISO[permiso]}</Text>
          {permiso !== 'concedido' ? <Boton texto={permiso === 'denegado' ? 'Abrir ajustes del teléfono' : 'Permitir notificaciones'} onPress={pedir} /> : null}
          {programados !== null ? <Text className="text-accent-500 text-sm font-semibold">{programados} avisos programados</Text> : null}
        </Tarjeta>

        <Tarjeta className="gap-3">
          <View className="flex-row items-center gap-2">
            <Ionicons name="chatbubble-ellipses" size={22} color={colores.secundario} />
            <Text className="text-ink font-bold text-base">Mensaje de cobro</Text>
          </View>
          <Text className="text-slate-500 text-xs">Usa {'{nombre}'}, {'{propiedad}'} y {'{saldo}'}.</Text>
          <TextInput
            value={plantilla}
            onChangeText={setPlantilla}
            multiline
            accessibilityLabel="Mensaje de cobro"
            className="bg-slate-100 rounded-2xl p-3 text-ink min-h-24"
            textAlignVertical="top"
          />
          <Text className="text-slate-500 text-sm">Vista previa: {vista}</Text>
          <View className="gap-2">
            <Boton texto="Guardar mensaje" onPress={guardarPlantilla} />
            <Boton texto="Restablecer" variante="secundario" onPress={() => setPlantilla(PLANTILLA_POR_DEFECTO)} />
          </View>
        </Tarjeta>

        <Pressable onPress={() => router.push('/resumen-mensual')} accessibilityRole="button" accessibilityLabel="Abrir resumen mensual">
          <Tarjeta className="flex-row items-center gap-3">
            <Ionicons name="bar-chart" size={22} color={colores.secundario} />
            <Text className="flex-1 text-ink font-bold text-base">Resumen mensual</Text>
            <Ionicons name="chevron-forward" size={20} color={colores.textoSuave} />
          </Tarjeta>
        </Pressable>

        <Boton texto="Cerrar sesión" variante="peligro" onPress={salir} />
      </ScrollView>
    </View>
  );
}
