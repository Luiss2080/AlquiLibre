import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { Boton } from '../src/components/Boton';
import { Campo } from '../src/components/Campo';
import { EstadoVacio } from '../src/components/EstadoVacio';
import { listarCobros, registrarPago, saldoDe, type Cobro } from '../src/db/pagos';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { periodoDe, validarPago, type ErroresPago } from '../src/lib/pagos';

export default function RegistrarPago() {
  const db = useSQLiteContext();
  const router = useRouter();
  const params = useLocalSearchParams<{ inquilinoId?: string }>();
  const [cobros, setCobros] = useState<Cobro[] | null>(null);
  const [elegido, setElegido] = useState<number | null>(params.inquilinoId ? Number(params.inquilinoId) : null);
  const [periodo, setPeriodo] = useState(periodoDe());
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(hoyISO());
  const [saldo, setSaldo] = useState(0);
  const [errores, setErrores] = useState<ErroresPago>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    listarCobros(db).then(setCobros);
  }, [db]);

  const cobro = cobros?.find((c) => c.inquilinoId === elegido) ?? null;

  useEffect(() => {
    if (!cobro) return;
    saldoDe(db, cobro.inquilinoId, cobro.montoMensual, periodo.trim()).then((s) => {
      setSaldo(s);
      setMonto(s > 0 ? String(s) : '');
    });
  }, [db, cobro, periodo]);

  async function guardar() {
    if (!cobro) return;
    const r = validarPago({ periodo, monto, fecha, saldo });
    if (!r.ok) return setErrores(r.errores);
    setErrores({});
    setGuardando(true);
    try {
      const id = await registrarPago(db, { inquilino_id: cobro.inquilinoId, periodo: periodo.trim(), monto: r.monto, fecha: fecha.trim(), recibo_nro: null }, cobro.montoMensual);
      router.replace({ pathname: '/recibo/[id]', params: { id } });
    } catch (e) {
      Alert.alert('No se pudo guardar', e instanceof Error ? e.message : 'Inténtalo de nuevo');
    } finally {
      setGuardando(false);
    }
  }

  if (cobros === null) return <Stack.Screen options={{ title: 'Registrar pago' }} />;
  if (cobros.length === 0) {
    return (
      <View className="flex-1 bg-surface">
        <Stack.Screen options={{ title: 'Registrar pago' }} />
        <EstadoVacio icono="people" mensaje="Primero asigna un inquilino a una propiedad para registrar pagos" accion="Ir a propiedades" onAccion={() => router.replace('/propiedades')} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView className="flex-1 bg-surface" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: 'Registrar pago' }} />
      <ScrollView contentContainerClassName="p-4 gap-4" keyboardShouldPersistTaps="handled">
        <Text className="text-ink font-semibold">Inquilino</Text>
        <View className="gap-2">
          {cobros.map((c) => (
            <Pressable
              key={c.inquilinoId}
              onPress={() => setElegido(c.inquilinoId)}
              accessibilityRole="radio"
              accessibilityState={{ selected: c.inquilinoId === elegido }}
              className={`rounded-2xl p-3 border ${c.inquilinoId === elegido ? 'bg-blue-50 border-brand-600' : 'bg-white border-slate-200'}`}
            >
              <Text className="text-ink font-bold">{c.nombre}</Text>
              <Text className="text-slate-500 text-sm">
                {c.propiedad} · {formatearMonto(c.montoMensual)} · saldo del mes {formatearMonto(c.saldo)}
              </Text>
            </Pressable>
          ))}
        </View>
        {!cobro ? <Text className="text-slate-500">Elige un inquilino para continuar</Text> : (
          <>
            <Campo etiqueta="Período (AAAA-MM)" value={periodo} onChangeText={setPeriodo} error={errores.periodo} />
            <Text className="text-slate-500 -mt-2">Saldo del período: {formatearMonto(saldo)}</Text>
            <Campo etiqueta="Monto (Bs)" value={monto} onChangeText={setMonto} keyboardType="decimal-pad" error={errores.monto} />
            <Campo etiqueta="Fecha (AAAA-MM-DD)" value={fecha} onChangeText={setFecha} error={errores.fecha} />
            <Boton texto={guardando ? 'Guardando…' : 'Guardar y emitir recibo'} onPress={guardar} deshabilitado={guardando} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
