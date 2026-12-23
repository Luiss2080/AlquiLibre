import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Aparece,
  BotonDegradado,
  Campo,
  CuentasDemo,
  Hoja,
  ImagenAncha,
  useDialogos,
  type CuentaDemo,
} from '../src/components/ui';
import { REDES } from '../src/config/redes';
import { DEMO, sembrarCuentasDemo, sesionDe, verificar } from '../src/db/cuentas';
import { validarCredenciales, type ErroresCuenta } from '../src/lib/cuenta';
import { contadorIntentos, intentosRestantes, textoBloqueo } from '../src/lib/intentos';
import { abrirSesion, recordarCuenta } from '../src/lib/sesion';
import { cabeceras, marca } from '../src/ui/imagenes';
import { ANCHO_HOJA } from '../src/ui/responsive';
import { espacios } from '../src/ui/tokens';
import { SoloClaro, useColores } from '../src/ui/tema';

const intentos = contadorIntentos('login');

/** Cuentas sembradas en la base local para probar cada rol (docs/CREDENCIALES.md). */
const CUENTAS_DEMO: CuentaDemo[] = [
  {
    etiqueta: 'Dueña',
    detalle: 'Con morosos',
    icono: 'key',
    usuario: DEMO.duenia.usuario,
    clave: DEMO.duenia.clave,
  },
  {
    etiqueta: 'Encargado',
    detalle: 'Solo cobros',
    icono: 'wallet',
    usuario: DEMO.encargado.usuario,
    clave: DEMO.encargado.clave,
  },
  {
    etiqueta: 'Nuevo',
    detalle: 'Sin datos',
    icono: 'sparkles',
    usuario: DEMO.nuevo.usuario,
    clave: DEMO.nuevo.clave,
  },
];

export default function Login() {
  const colores = useColores();
  const router = useRouter();
  const dialogos = useDialogos();
  const { top } = useSafeAreaInsets();
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [errores, setErrores] = useState<ErroresCuenta>({});
  const [entrando, setEntrando] = useState(false);

  useEffect(() => {
    if (__DEV__)
      sembrarCuentasDemo().catch((e) => console.warn('No se sembraron las cuentas de prueba', e));
  }, []);

  async function entrar() {
    const e = validarCredenciales(usuario, clave);
    setErrores(e);
    if (e.usuario || e.clave) return;
    const espera = await intentos.bloqueado();
    if (espera > 0) {
      await dialogos.avisar({ titulo: 'Espera un momento', mensaje: textoBloqueo(espera), tipo: 'aviso', icono: 'hourglass-outline' });
      return;
    }
    setEntrando(true);
    try {
      if (__DEV__) await sembrarCuentasDemo();
      const cuenta = await verificar(usuario, clave);
      if (!cuenta) {
        setEntrando(false);
        const estado = await intentos.fallo();
        const quedan = intentosRestantes(estado);
        await dialogos.avisar({
          titulo: 'No pudimos entrar',
          mensaje:
            estado.fallos === 0
              ? `Usuario o contraseña incorrectos. ${textoBloqueo(Math.round((estado.hasta - Date.now()) / 1000))}`
              : quedan <= 2
                ? `Usuario o contraseña incorrectos. Te quedan ${quedan} ${quedan === 1 ? 'intento' : 'intentos'} antes de una pausa.`
                : 'Usuario o contraseña incorrectos.',
          tipo: 'error',
        });
        return;
      }
      await intentos.exito();
      await recordarCuenta(recordar ? cuenta.id : null);
      abrirSesion(await sesionDe(cuenta));
      router.replace('/');
    } catch (err) {
      console.error(err);
      setEntrando(false);
      await dialogos.avisar({
        titulo: 'Algo salió mal',
        mensaje: 'No se pudo abrir la base local. Inténtalo de nuevo.',
        tipo: 'error',
      });
    } finally {
      setEntrando(false);
    }
  }

  function abrirRed(red: (typeof REDES)[number]) {
    if (!red.url)
      return dialogos.avisar({
        titulo: red.etiqueta,
        mensaje: 'Muy pronto vas a encontrarnos aquí.',
        icono: 'megaphone-outline',
      });
    Linking.openURL(red.url);
  }

  return (
    // El login se ve siempre en claro: la cabecera y el pie son ilustraciones con fondo blanco.
    <SoloClaro.Provider value>
    <View className="flex-1 bg-superficie tema-claro">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            <ImagenAncha
              source={cabeceras.login}
              proporcion={cabeceras.proporcionLogin}
              accessibilityIgnoresInvertColors
            />
            <View
              className="absolute left-5 max-w-[52%]"
              style={{ top: top + espacios.xl }}
              accessible
              accessibilityRole="header"
              accessibilityLabel="AlquiLibre. Tus alquileres, cobros y recibos en un solo lugar"
            >
              <View className="flex-row items-center gap-2.5">
                <Image source={marca.icono} style={estilos.logo} />
                <Text className="text-28 font-black text-marca-texto tracking-[-0.5px]">
                  Alqui<Text style={{ color: colores.primario }}>Libre</Text>
                </Text>
              </View>
              <Text className="mt-1.5 text-14 font-bold text-tinta leading-19">
                Tus alquileres, cobros y recibos en un solo lugar
              </Text>
            </View>
          </View>

          <Aparece indice={1} style={estilos.tarjeta}>
            <Hoja relleno={espacios.xxl} style={{ gap: espacios.l }}>
              <View>
                <View className="flex-row items-center">
                  <View className="w-1 h-6 rounded-[2px] bg-acento mr-2.5" />
                  <Text className="text-24 font-black text-tinta" accessibilityRole="header">
                    Iniciar sesión
                  </Text>
                </View>
                <Text className="mt-1 text-14 text-gris">
                  Accede a tu cuenta para continuar
                </Text>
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

              <View className="flex-row items-center justify-between flex-wrap gap-2">
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: recordar }}
                  onPress={() => setRecordar((v) => !v)}
                  className="flex-row items-center gap-1.5"
                  hitSlop={6}
                >
                  <Ionicons
                    name={recordar ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={colores.secundario}
                  />
                  <Text className="text-14 text-tinta">Recordarme</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="link"
                  onPress={() => router.push('/recuperar')}
                  hitSlop={6}
                >
                  <Text className="text-14 font-extrabold text-enlace">
                    ¿Olvidaste tu contraseña?
                  </Text>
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

              <BotonDegradado
                texto="Iniciar sesión"
                icono="log-in-outline"
                onPress={entrar}
                cargando={entrando}
              />
            </Hoja>
          </Aparece>

          <View className="flex-row justify-center items-center mt-5 gap-1.5">
            <Text className="text-14 text-gris">¿No tienes cuenta?</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/registro')}
              hitSlop={6}
            >
              <Text className="text-14 font-extrabold text-enlace">Crea una gratis</Text>
            </Pressable>
          </View>
          <View style={{ flex: 1 }} />
          <View className="mt-4">
            <ImagenAncha
              source={cabeceras.pieLogin}
              proporcion={cabeceras.proporcionPie}
              accessibilityIgnoresInvertColors
            />
            <View className="absolute left-0 right-0 bottom-0 top-[38%] items-center justify-center gap-2.5">
              <Text className="text-white text-15 font-extrabold tracking-[0.2px]">
                Cobra a tiempo, sin cuadernos
              </Text>
              <View className="flex-row gap-2.5">
                {REDES.map((r) => (
                  <Pressable
                    key={r.id}
                    onPress={() => abrirRed(r)}
                    accessibilityRole="link"
                    accessibilityLabel={r.etiqueta}
                    className="w-[38px] h-[38px] rounded-[19px] bg-white items-center justify-center"
                  >
                    <FontAwesome6 name={r.icono} size={16} color={colores.secundario} />
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
    </SoloClaro.Provider>
  );
}

const estilos = StyleSheet.create({
  logo: { width: 52, height: 52, borderRadius: 14 },
  // En tablet la tarjeta no se estira: queda centrada con el ancho de las hojas.
  tarjeta: { marginTop: -72, paddingHorizontal: espacios.l, width: '100%', maxWidth: ANCHO_HOJA + espacios.l * 2, alignSelf: 'center' },
});
