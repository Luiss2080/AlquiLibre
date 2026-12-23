import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aparece, BotonDegradado, Campo, CuentasDemo, Hoja, ImagenAncha, useDialogos, type CuentaDemo } from '../src/components/ui';
import { REDES } from '../src/config/redes';
import { DEMO, sembrarCuentasDemo, sesionDe, verificar } from '../src/db/cuentas';
import { validarCredenciales, type ErroresCuenta } from '../src/lib/cuenta';
import { abrirSesion, recordarCuenta } from '../src/lib/sesion';
import { cabeceras, marca } from '../src/ui/imagenes';
import { colores, espacios } from '../src/ui/tokens';

/** Cuentas sembradas en la base local para probar cada rol (docs/CREDENCIALES.md). */
const CUENTAS_DEMO: CuentaDemo[] = [
  { etiqueta: 'Dueña', detalle: 'Con morosos', icono: 'key', usuario: DEMO.duenia.usuario, clave: DEMO.duenia.clave },
  { etiqueta: 'Encargado', detalle: 'Solo cobros', icono: 'wallet', usuario: DEMO.encargado.usuario, clave: DEMO.encargado.clave },
  { etiqueta: 'Nuevo', detalle: 'Sin datos', icono: 'sparkles', usuario: DEMO.nuevo.usuario, clave: DEMO.nuevo.clave },
];

export default function Login() {
  const router = useRouter();
  const dialogos = useDialogos();
  const { top } = useSafeAreaInsets();
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [errores, setErrores] = useState<ErroresCuenta>({});
  const [entrando, setEntrando] = useState(false);

  useEffect(() => {
    if (__DEV__) sembrarCuentasDemo().catch((e) => console.warn('No se sembraron las cuentas de prueba', e));
  }, []);

  async function entrar() {
    const e = validarCredenciales(usuario, clave);
    setErrores(e);
    if (e.usuario || e.clave) return;
    setEntrando(true);
    try {
      if (__DEV__) await sembrarCuentasDemo();
      const cuenta = await verificar(usuario, clave);
      if (!cuenta) {
        setEntrando(false);
        await dialogos.avisar({ titulo: 'No pudimos entrar', mensaje: 'Usuario o contraseña incorrectos.', tipo: 'error' });
        return;
      }
      await recordarCuenta(recordar ? cuenta.id : null);
      abrirSesion(await sesionDe(cuenta));
      router.replace('/');
    } catch (err) {
      console.error(err);
      setEntrando(false);
      await dialogos.avisar({ titulo: 'Algo salió mal', mensaje: 'No se pudo abrir la base local. Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setEntrando(false);
    }
  }

  function proveedor(nombre: string) {
    dialogos.avisar({
      titulo: `Entrar con ${nombre}`,
      mensaje: `Necesita internet y un servidor, y AlquiLibre funciona sin conexión. Usa tu usuario y contraseña.`,
      icono: 'cloud-offline-outline',
    });
  }

  function abrirRed(red: (typeof REDES)[number]) {
    if (!red.url) return dialogos.avisar({ titulo: red.etiqueta, mensaje: 'Muy pronto vas a encontrarnos aquí.', icono: 'megaphone-outline' });
    Linking.openURL(red.url);
  }

  return (
    <View style={estilos.raiz}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View>
            <ImagenAncha source={cabeceras.login} proporcion={cabeceras.proporcionLogin} accessibilityIgnoresInvertColors />
            <View style={[estilos.marca, { top: top + espacios.xl }]} accessible accessibilityRole="header" accessibilityLabel="AlquiLibre. Tus alquileres, cobros y recibos en un solo lugar">
              <View style={estilos.filaMarca}>
                <Image source={marca.icono} style={estilos.logo} />
                <Text style={estilos.nombre}>
                  Alqui<Text style={{ color: colores.primario }}>Libre</Text>
                </Text>
              </View>
              <Text style={estilos.eslogan}>Tus alquileres, cobros y recibos en un solo lugar</Text>
            </View>
          </View>

          <Aparece indice={1} style={estilos.tarjeta}>
            <Hoja relleno={espacios.xxl} style={{ gap: espacios.l }}>
              <View>
                <View style={estilos.filaTitulo}>
                  <View style={estilos.barra} />
                  <Text style={estilos.titulo} accessibilityRole="header">
                    Iniciar sesión
                  </Text>
                </View>
                <Text style={estilos.subtitulo}>Accede a tu cuenta para continuar</Text>
              </View>

              <Campo
                etiqueta="Usuario"
                icono="person-outline"
                placeholder="Tu usuario"
                value={usuario}
                onChangeText={setUsuario}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                returnKeyType="next"
                error={errores.usuario}
              />
              <Campo
                etiqueta="Contraseña"
                icono="lock-closed-outline"
                placeholder="Tu contraseña"
                value={clave}
                onChangeText={setClave}
                secreto
                autoComplete="password"
                returnKeyType="go"
                onSubmitEditing={entrar}
                error={errores.clave}
              />

              <View style={estilos.opciones}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: recordar }}
                  onPress={() => setRecordar((v) => !v)}
                  style={estilos.recordar}
                  hitSlop={6}
                >
                  <Ionicons name={recordar ? 'checkbox' : 'square-outline'} size={22} color={colores.secundario} />
                  <Text style={estilos.textoOpcion}>Recordarme</Text>
                </Pressable>
                <Pressable accessibilityRole="link" onPress={() => router.push('/recuperar')} hitSlop={6}>
                  <Text style={estilos.enlace}>¿Olvidaste tu contraseña?</Text>
                </Pressable>
              </View>

              <CuentasDemo
                cuentas={CUENTAS_DEMO}
                elegida={usuario.trim().toLowerCase()}
                onElegir={(c) => {
                  setUsuario(c.usuario);
                  setClave(c.clave);
                  setErrores({});
                }}
              />

              <BotonDegradado texto="Iniciar sesión" icono="log-in-outline" onPress={entrar} cargando={entrando} />

              <View style={estilos.separador}>
                <View style={estilos.linea} />
                <Text style={estilos.textoSeparador}>O CONTINÚA CON</Text>
                <View style={estilos.linea} />
              </View>
              <View style={estilos.filaProveedores}>
                <Pressable onPress={() => proveedor('Google')} accessibilityRole="button" accessibilityLabel="Continuar con Google" style={estilos.proveedor}>
                  <FontAwesome6 name="google" size={18} color="#EA4335" />
                  <Text style={estilos.textoProveedor}>Google</Text>
                </Pressable>
                <Pressable onPress={() => proveedor('Facebook')} accessibilityRole="button" accessibilityLabel="Continuar con Facebook" style={estilos.proveedor}>
                  <FontAwesome6 name="facebook" size={18} color="#1877F2" />
                  <Text style={estilos.textoProveedor}>Facebook</Text>
                </Pressable>
              </View>
            </Hoja>
          </Aparece>

          <View style={estilos.pie}>
            <Text style={estilos.textoPie}>¿No tienes cuenta?</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push('/registro')} hitSlop={6}>
              <Text style={estilos.enlace}>Crea una gratis</Text>
            </Pressable>
          </View>
          <View style={{ flex: 1 }} />
          <View style={estilos.zonaPie}>
            <ImagenAncha source={cabeceras.pieLogin} proporcion={cabeceras.proporcionPie} accessibilityIgnoresInvertColors />
            <View style={estilos.sobrePie}>
              <Text style={estilos.lemaPie}>Cobra a tiempo, sin cuadernos</Text>
              <View style={estilos.redes}>
                {REDES.map((r) => (
                  <Pressable key={r.id} onPress={() => abrirRed(r)} accessibilityRole="link" accessibilityLabel={r.etiqueta} style={estilos.red}>
                    <FontAwesome6 name={r.icono} size={16} color={colores.secundario} />
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const estilos = StyleSheet.create({
  // Blanco como la parte baja de la cabecera y la de arriba de la ola del pie.
  raiz: { flex: 1, backgroundColor: colores.blanco },
  marca: { position: 'absolute', left: espacios.xl, maxWidth: '52%' },
  filaMarca: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 52, height: 52, borderRadius: 14 },
  nombre: { fontSize: 28, fontWeight: '900', color: colores.profundo, letterSpacing: -0.5 },
  eslogan: { marginTop: 6, fontSize: 14, fontWeight: '700', color: colores.tinta, lineHeight: 19 },
  tarjeta: { marginTop: -72, marginHorizontal: espacios.l },
  filaTitulo: { flexDirection: 'row', alignItems: 'center' },
  barra: { width: 4, height: 24, borderRadius: 2, backgroundColor: colores.acento, marginRight: 10 },
  titulo: { fontSize: 24, fontWeight: '900', color: colores.tinta },
  subtitulo: { marginTop: 4, fontSize: 14, color: colores.gris },
  opciones: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  recordar: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  textoOpcion: { fontSize: 14, color: colores.tinta },
  enlace: { fontSize: 14, fontWeight: '800', color: colores.secundario },
  separador: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  linea: { flex: 1, height: 1, backgroundColor: colores.linea },
  textoSeparador: { fontSize: 11.5, fontWeight: '800', color: colores.gris, letterSpacing: 0.6 },
  filaProveedores: { flexDirection: 'row', gap: 12 },
  proveedor: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colores.linea,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  textoProveedor: { fontSize: 15, fontWeight: '800', color: colores.tinta },
  pie: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: espacios.xl, gap: 6 },
  textoPie: { fontSize: 14, color: colores.gris },
  zonaPie: { marginTop: espacios.l },
  sobrePie: { position: 'absolute', left: 0, right: 0, bottom: 0, top: '38%', alignItems: 'center', justifyContent: 'center', gap: 10 },
  lemaPie: { color: colores.blanco, fontSize: 15, fontWeight: '800', letterSpacing: 0.2 },
  redes: { flexDirection: 'row', gap: 10 },
  red: { width: 38, height: 38, borderRadius: 19, backgroundColor: colores.blanco, alignItems: 'center', justifyContent: 'center' },
});
