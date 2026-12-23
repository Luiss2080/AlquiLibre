import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Alert, Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, TextInput, View, type TextInputProps } from 'react-native';

import { REDES } from '../src/config/redes';
import { iniciarSesion } from '../src/estado-bloqueo';
import { crearCuenta, hayCuenta, recordarSesion, restablecerCuenta, validarCredenciales, verificarCuenta, type ErroresCuenta } from '../src/lib/cuenta';
import { colores } from '../src/theme';

function CampoLogin({ icono, error, children, ...props }: { icono: keyof typeof Ionicons.glyphMap; error?: string; children?: ReactNode } & TextInputProps) {
  return (
    <View className="gap-1">
      <View className={`flex-row items-center bg-slate-100 rounded-full h-14 pl-2 pr-4 border ${error ? 'border-red-500' : 'border-transparent'}`}>
        <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
          <Ionicons name={icono} size={20} color={colores.secundario} />
        </View>
        <TextInput placeholderTextColor="#64748b" className="flex-1 text-ink text-base" autoCapitalize="none" autoCorrect={false} {...props} />
        {children}
      </View>
      {error ? <Text className="text-red-600 text-sm ml-4">{error}</Text> : null}
    </View>
  );
}

export default function Login() {
  const router = useRouter();
  const [existe, setExiste] = useState<boolean | null>(null);
  const [creando, setCreando] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
  const [recordar, setRecordar] = useState(true);
  const [errores, setErrores] = useState<ErroresCuenta>({});
  const [error, setError] = useState('');

  useEffect(() => {
    hayCuenta().then((h) => {
      setExiste(h);
      setCreando(!h);
    });
  }, []);

  async function entrar() {
    setError('');
    const e = validarCredenciales(usuario, clave);
    setErrores(e);
    if (e.usuario || e.clave) return;
    if (creando) {
      await crearCuenta(usuario, clave);
    } else if (!(await verificarCuenta(usuario, clave))) {
      return setError('Usuario o contraseña incorrectos');
    }
    await recordarSesion(recordar, usuario.trim());
    iniciarSesion(usuario.trim());
    router.replace('/');
  }

  function recuperar() {
    Alert.alert(
      'Recuperar acceso',
      'AlquiLibre funciona sin servidor, por lo que no puede enviarte un correo. Puedes crear una cuenta nueva: tus propiedades, pagos y recibos se conservan.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Crear cuenta nueva',
          style: 'destructive',
          onPress: async () => {
            await restablecerCuenta();
            setExiste(false);
            setCreando(true);
          },
        },
      ],
    );
  }

  function proveedor(nombre: string) {
    Alert.alert(nombre, `Iniciar sesión con ${nombre} necesita internet y un servidor, y AlquiLibre funciona sin conexión. Por ahora usa tu usuario y contraseña.`);
  }

  function abrirRed(red: (typeof REDES)[number]) {
    if (!red.url) return Alert.alert(red.etiqueta, 'Próximamente');
    Linking.openURL(red.url);
  }

  if (existe === null) return <View className="flex-1 bg-surface" />;

  return (
    <KeyboardAvoidingView className="flex-1 bg-surface" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerClassName="pb-8" keyboardShouldPersistTaps="handled" bounces={false}>
        <View style={{ height: 270, overflow: 'hidden' }}>
          <Image source={require('../assets/images/cabeceras/login-hero.png')} resizeMode="cover" style={{ position: 'absolute', right: 0, top: 0, height: 270, width: 270 * 1.929 }} accessibilityElementsHidden />
          <View className="bg-white/85 rounded-2xl p-3 self-start" style={{ marginTop: 56, marginLeft: 16 }}>
            <View className="flex-row items-center gap-3">
              <Image source={require('../assets/images/marca/app-icon.png')} style={{ width: 60, height: 60, borderRadius: 16 }} accessibilityLabel="Logo de AlquiLibre" />
              <Text className="text-brand-800 text-3xl font-extrabold">
                Alqui<Text className="text-brand-500">Libre</Text>
              </Text>
            </View>
            <Text className="text-ink mt-1 text-xs font-semibold" style={{ maxWidth: 200 }}>Tus alquileres, cobros y recibos en un solo lugar</Text>
          </View>
        </View>

        <View className="bg-white -mt-8 mx-3 rounded-card p-5 gap-4 shadow-lg">
          <View className="flex-row gap-3 items-center">
            <View className="w-1 h-10 rounded-full bg-brand-600" />
            <View>
              <Text className="text-ink text-2xl font-extrabold">{creando ? 'Crear cuenta' : 'Iniciar sesión'}</Text>
              <Text className="text-slate-500 text-sm">{creando ? 'Crea tu usuario para proteger tus datos' : 'Accede a tu cuenta para continuar'}</Text>
            </View>
          </View>

          <CampoLogin icono="person" placeholder="Usuario" value={usuario} onChangeText={setUsuario} error={errores.usuario} accessibilityLabel="Usuario" />
          <CampoLogin icono="lock-closed" placeholder="Contraseña" value={clave} onChangeText={setClave} secureTextEntry={!ver} error={errores.clave} accessibilityLabel="Contraseña">
            <Pressable onPress={() => setVer((v) => !v)} accessibilityRole="button" accessibilityLabel={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} hitSlop={10}>
              <Ionicons name={ver ? 'eye' : 'eye-off'} size={22} color="#475569" />
            </Pressable>
          </CampoLogin>
          {error ? <Text className="text-red-600 text-sm text-center">{error}</Text> : null}

          <View className="flex-row justify-between items-center">
            <Pressable onPress={() => setRecordar((r) => !r)} accessibilityRole="checkbox" accessibilityState={{ checked: recordar }} className="flex-row items-center gap-2">
              <View className={`w-6 h-6 rounded-md items-center justify-center border ${recordar ? 'bg-brand-600 border-brand-600' : 'bg-white border-slate-300'}`}>
                {recordar ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
              </View>
              <Text className="text-ink text-sm">Recordarme</Text>
            </Pressable>
            {!creando ? (
              <Pressable onPress={recuperar} accessibilityRole="button">
                <Text className="text-brand-600 font-bold text-xs">RECUPERAR ACCESO</Text>
              </Pressable>
            ) : null}
          </View>

          <Pressable onPress={entrar} accessibilityRole="button" accessibilityLabel={creando ? 'Crear cuenta y entrar' : 'Entrar'} className="h-14 rounded-full overflow-hidden items-center justify-center active:opacity-80">
            <LinearGradient colors={[colores.profundo, colores.secundario, colores.primario]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
            <View className="flex-row items-center gap-3">
              <Ionicons name="enter-outline" size={24} color="#fff" />
              <Text className="text-white font-extrabold text-lg">{creando ? 'Crear y entrar' : 'Entrar'}</Text>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            </View>
          </Pressable>

          <View className="flex-row items-center gap-3">
            <View className="flex-1 h-px bg-slate-200" />
            <Text className="text-slate-500 text-xs font-bold">O CONTINÚA CON</Text>
            <View className="flex-1 h-px bg-slate-200" />
          </View>
          <View className="flex-row gap-3">
            <Pressable onPress={() => proveedor('Google')} accessibilityRole="button" accessibilityLabel="Continuar con Google" className="flex-1 h-12 rounded-2xl border border-slate-200 flex-row items-center justify-center gap-2 active:bg-slate-50">
              <FontAwesome6 name="google" size={18} color="#ea4335" />
              <Text className="text-ink font-bold">Google</Text>
            </Pressable>
            <Pressable onPress={() => proveedor('Facebook')} accessibilityRole="button" accessibilityLabel="Continuar con Facebook" className="flex-1 h-12 rounded-2xl border border-slate-200 flex-row items-center justify-center gap-2 active:bg-slate-50">
              <FontAwesome6 name="facebook" size={20} color="#1877f2" />
              <Text className="text-ink font-bold">Facebook</Text>
            </Pressable>
          </View>

          <Text className="text-slate-500 text-[11px] font-bold text-center tracking-widest">SÍGUENOS EN REDES</Text>
          <View className="flex-row justify-center gap-3">
            {REDES.map((r) => (
              <Pressable key={r.id} onPress={() => abrirRed(r)} accessibilityRole="link" accessibilityLabel={r.etiqueta} className="w-11 h-11 rounded-full border border-blue-200 items-center justify-center active:bg-blue-50">
                <FontAwesome6 name={r.icono} size={18} color={colores.secundario} />
              </Pressable>
            ))}
          </View>

          {creando && existe ? (
            <Pressable onPress={() => setCreando(false)} accessibilityRole="button">
              <Text className="text-center text-slate-500">¿Ya tienes cuenta? <Text className="text-brand-600 font-bold">Iniciar sesión</Text></Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
