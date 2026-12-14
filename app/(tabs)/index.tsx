import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, ImageBackground, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccesoRapido } from '../../src/components/AccesoRapido';
import { Chip } from '../../src/components/Chip';
import { EstadoVacio } from '../../src/components/EstadoVacio';
import { Tarjeta } from '../../src/components/Tarjeta';
import { estadisticas, listarCobros, listarUltimosPagos, resumenDelMes, type Estadisticas, type Cobro, type ResumenMes } from '../../src/db/pagos';
import { cerrarSesionLocal, usuarioActual } from '../../src/estado-bloqueo';
import { recordarSesion } from '../../src/lib/cuenta';
import { formatearMontoCorto } from '../../src/lib/format';
import { diasParaVencer } from '../../src/lib/pagos';
import { nombreMes, saludoPorHora } from '../../src/lib/saludo';
import { NOMBRE, colores } from '../../src/theme';

type Pago = Awaited<ReturnType<typeof listarUltimosPagos>>[number];

const BARRAS = [0.3, 0.45, 0.65, 0.85, 1];

function Vencimiento({ c, hoy }: { c: Cobro; hoy: Date }) {
  const dias = diasParaVencer(c.finContrato, hoy);
  const vencido = dias !== null && dias < 0;
  const texto = vencido ? 'vencido' : dias === 0 ? 'vence hoy' : `vence en ${dias} días`;
  return (
    <View className="flex-row items-center py-2 border-b border-slate-100">
      <View className="w-9 h-9 rounded-xl bg-blue-50 items-center justify-center mr-3">
        <Ionicons name="business-outline" size={20} color={colores.secundario} />
      </View>
      <Text className="flex-1 text-ink text-sm" numberOfLines={1}>
        {c.propiedad} · {c.nombre} · {texto}
      </Text>
      <Chip tono={vencido ? 'peligro' : 'aviso'} texto={vencido ? 'Vencido' : 'Por vencer'} />
    </View>
  );
}

export default function Inicio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const ahora = new Date();
  const [resumen, setResumen] = useState<ResumenMes>({ cobrado: 0, esperado: 0, pendiente: 0, morosos: 0 });
  const [ultimos, setUltimos] = useState<Pago[]>([]);
  const [vencimientos, setVencimientos] = useState<Cobro[]>([]);
  const [stats, setStats] = useState<Estadisticas>({ pagosDelMes: 0, recibosEmitidos: 0, propiedades: 0, ocupadas: 0 });
  const usuario = usuarioActual() ?? 'Propietario';

  const cargar = useCallback(() => {
    const hoy = new Date();
    resumenDelMes(db).then(setResumen);
    listarUltimosPagos(db).then(setUltimos);
    listarCobros(db).then((cs) =>
      setVencimientos(
        cs
          .filter((c) => {
            const d = diasParaVencer(c.finContrato, hoy);
            return d !== null && d <= 30;
          })
          .sort((a, b) => (diasParaVencer(a.finContrato, hoy) ?? 0) - (diasParaVencer(b.finContrato, hoy) ?? 0))
          .slice(0, 3),
      ),
    );
    estadisticas(db).then(setStats);
  }, [db]);
  useFocusEffect(cargar);

  const { cobrado, pendiente, morosos, esperado } = resumen;
  const avance = esperado > 0 ? Math.min(100, Math.round((cobrado / esperado) * 100)) : 0;

  async function salir() {
    await recordarSesion(false, '');
    cerrarSesionLocal();
    router.replace('/bloqueo');
  }

  const botonCabecera = 'w-10 h-10 rounded-full bg-white/20 items-center justify-center active:bg-white/30';

  return (
    <ScrollView className="flex-1 bg-surface" contentContainerClassName="pb-28">
      <ImageBackground source={require('../../assets/images/login-hero.png')} resizeMode="cover" style={{ overflow: 'hidden' }}>
        <LinearGradient
          colors={['rgba(30,58,138,0.97)', 'rgba(37,99,235,0.88)', 'rgba(14,165,233,0.72)']}
          style={{ paddingTop: top + 10, paddingHorizontal: 16, paddingBottom: 48 }}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Image source={require('../../assets/images/app-icon.png')} style={{ width: 28, height: 28, borderRadius: 8 }} accessibilityLabel="Logo" />
              <Text className="text-white text-lg font-extrabold">{NOMBRE}</Text>
            </View>
            <View className="flex-row gap-2">
              <Pressable onPress={cargar} accessibilityRole="button" accessibilityLabel="Actualizar" className={botonCabecera}>
                <Ionicons name="refresh" size={20} color={colores.blanco} />
              </Pressable>
              <Pressable onPress={salir} accessibilityRole="button" accessibilityLabel="Cerrar sesión" className={botonCabecera}>
                <Ionicons name="log-out-outline" size={20} color={colores.blanco} />
              </Pressable>
            </View>
          </View>
          <View className="flex-row items-center gap-3 mt-3">
            <View className="w-12 h-12 rounded-full bg-white/15 border border-white/60 items-center justify-center">
              <Text className="text-white text-xl font-bold">{usuario.charAt(0).toUpperCase()}</Text>
            </View>
            <View>
              <Text className="text-blue-100 text-sm">{saludoPorHora(ahora.getHours())} · @{usuario}</Text>
              <View className="flex-row items-center gap-1">
                <Text className="text-white text-2xl font-bold">{usuario}</Text>
                <Ionicons name="checkmark-circle" size={18} color="#34d399" />
              </View>
            </View>
          </View>
        </LinearGradient>
      </ImageBackground>

      <View className="px-3 -mt-8 gap-3">
        <Tarjeta className="gap-3">
          <View className="flex-row items-center gap-3">
            <Image source={require('../../assets/images/app-icon.png')} style={{ width: 52, height: 52, borderRadius: 14 }} accessibilityLabel="Logo" />
            <View className="w-px h-12 bg-slate-200" />
            <View className="flex-1">
              <Text className="text-slate-600 font-semibold">Cobrado en {nombreMes(ahora)}</Text>
              <Text className="text-ink text-4xl font-extrabold">{formatearMontoCorto(cobrado)}</Text>
            </View>
            <View className="flex-row items-end gap-1 h-12">
              {BARRAS.map((h, i) => (
                <View key={i} className="w-2.5 rounded-sm bg-brand-500" style={{ height: 48 * h, opacity: 0.4 + h * 0.6 }} />
              ))}
            </View>
          </View>
          <View className="flex-row gap-2 flex-wrap">
            <Chip tono="aviso" texto={`Pendiente: ${formatearMontoCorto(pendiente)}`} />
            <Pressable onPress={() => router.push('/morosos')} accessibilityRole="button" accessibilityLabel={`Ver morosos: ${morosos}`}>
              <Chip tono="peligro" texto={`Morosos: ${morosos}`} />
            </Pressable>
          </View>
          <View className="flex-row items-center gap-3">
            <View className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <View className="h-full bg-accent-500 rounded-full" style={{ width: `${avance}%` }} />
            </View>
            <Text className="text-accent-500 font-bold">{avance}%</Text>
          </View>
        </Tarjeta>

        <View className="flex-row gap-2">
          <AccesoRapido icono="card" titulo="Registrar pago" subtitulo="Cobro del mes" onPress={() => router.push('/registrar-pago')} />
          <AccesoRapido icono="person-add" titulo="Nuevo inquilino" subtitulo="Agregar contrato" onPress={() => router.push('/inquilinos')} />
          <AccesoRapido icono="document-text" titulo="Ver recibos" subtitulo="PDF y WhatsApp" onPress={() => router.push('/propiedades')} />
        </View>

        <Pressable onPress={() => router.push('/resumen-mensual')} accessibilityRole="button" accessibilityLabel="Abrir resumen mensual">
        <Tarjeta>
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center gap-2">
              <View className="w-10 h-10 rounded-xl bg-brand-600 items-center justify-center">
                <Ionicons name="pulse" size={22} color={colores.blanco} />
              </View>
              <View>
                <Text className="text-ink text-lg font-bold">Tu actividad</Text>
                <Text className="text-slate-500 text-xs">Cómo vas este mes</Text>
              </View>
            </View>
            <Chip tono="exito" texto={`Cobrado ${avance}%`} />
          </View>
          <View className="flex-row flex-wrap">
            {[
              ['receipt', String(stats.pagosDelMes), 'pagos este mes'],
              ['document-text', String(stats.recibosEmitidos), 'recibos emitidos'],
              ['business', `${stats.ocupadas}/${stats.propiedades}`, 'propiedades ocupadas'],
              ['alert-circle', String(morosos), 'morosos'],
            ].map(([icono, valor, etiqueta]) => (
              <View key={etiqueta} className="w-1/2 flex-row items-center gap-2 py-2">
                <View className="w-10 h-10 rounded-xl bg-brand-800 items-center justify-center">
                  <Ionicons name={icono as keyof typeof Ionicons.glyphMap} size={20} color={colores.blanco} />
                </View>
                <View>
                  <Text className="text-ink text-lg font-extrabold">{valor}</Text>
                  <Text className="text-slate-500 text-xs">{etiqueta}</Text>
                </View>
              </View>
            ))}
          </View>
        </Tarjeta>
        </Pressable>

        <Tarjeta>
          <View className="flex-row items-center gap-2 mb-1">
            <Ionicons name="calendar-outline" size={22} color={colores.secundario} />
            <Text className="text-ink text-lg font-bold">Próximos vencimientos</Text>
          </View>
          {vencimientos.length === 0 ? (
            <Text className="text-slate-500 py-2">Todavía no hay vencimientos próximos.</Text>
          ) : (
            vencimientos.map((c) => <Vencimiento key={c.inquilinoId} c={c} hoy={ahora} />)
          )}
          {morosos > 0 ? (
            <Pressable onPress={() => router.push('/morosos')} accessibilityRole="button" className="pt-2">
              <Text className="text-brand-600 font-bold">Ver todos ›</Text>
            </Pressable>
          ) : null}
        </Tarjeta>

        <Tarjeta>
          <View className="flex-row items-center gap-2 mb-1">
            <Ionicons name="layers-outline" size={22} color={colores.secundario} />
            <Text className="text-ink text-lg font-bold">Últimos pagos</Text>
          </View>
          {ultimos.length === 0 ? (
            <EstadoVacio imagen={require('../../assets/images/empty-pagos.png')} icono="card" mensaje="Todavía no hay pagos. Registra el primero con «Registrar pago»" />
          ) : (
            ultimos.map((g) => (
              <View key={g.id} className="flex-row items-center py-2 border-b border-slate-100">
                <View className="w-9 h-9 rounded-full bg-blue-100 items-center justify-center mr-3">
                  <Text className="text-brand-800 font-bold">{g.inquilino.charAt(0).toUpperCase()}</Text>
                </View>
                <Text className="flex-1 text-ink text-sm" numberOfLines={1}>
                  {g.inquilino} · {g.propiedad ?? '—'}
                </Text>
                <Text className="text-ink font-bold mr-2">{formatearMontoCorto(g.monto)}</Text>
                <Chip tono="exito" texto="Pagado" />
              </View>
            ))
          )}
        </Tarjeta>
      </View>
    </ScrollView>
  );
}
