import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, Tabs, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useSQLiteContext } from 'expo-sqlite';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { iniciarSesion, usuarioActual } from '../../src/estado-bloqueo';
import { sesionRecordada } from '../../src/lib/cuenta';
import { colores } from '../../src/theme';

const ICONOS = {
  index: ['home', 'Inicio'],
  propiedades: ['business', 'Inmuebles'],
  cobrar: ['cash', 'Cobrar'],
  inquilinos: ['people', 'Inquilinos'],
  ajustes: ['settings', 'Ajustes'],
} as const;

export default function TabsLayout() {
  const router = useRouter();
  const db = useSQLiteContext();
  const [revisado, setRevisado] = useState(usuarioActual() !== null);
  const [autenticado, setAutenticado] = useState(usuarioActual() !== null);

  useEffect(() => {
    if (autenticado) return;
    sesionRecordada().then((u) => {
      if (u) {
        iniciarSesion(u);
        setAutenticado(true);
      }
      setRevisado(true);
    });
  }, [autenticado]);

  useEffect(() => {
    if (autenticado) reprogramarAvisos(db);
  }, [autenticado, db]);

  if (!revisado) return null;
  if (!autenticado) return <Redirect href="/bloqueo" />;

  return (
    <Tabs
      screenOptions={({ route }) => {
        const [icono, titulo] = ICONOS[route.name as keyof typeof ICONOS];
        const central = route.name === 'cobrar';
        return {
          headerShown: false,
          title: titulo,
          tabBarActiveTintColor: colores.blanco,
          tabBarInactiveTintColor: '#bfdbfe',
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
          tabBarItemStyle: { paddingTop: 6 },
          tabBarStyle: {
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 16,
            height: 64,
            borderRadius: 24,
            backgroundColor: colores.profundo,
            borderTopWidth: 0,
            elevation: 8,
          },
          tabBarIcon: ({ color, focused }) =>
            central ? (
              <LinearGradient
                colors={[colores.primario, colores.secundario]}
                style={{ width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', marginTop: -30, borderWidth: 4, borderColor: colores.fondo }}
              >
                <Ionicons name={icono} size={28} color={colores.blanco} />
              </LinearGradient>
            ) : (
              <View style={{ width: 58, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? colores.primario : 'transparent' }}>
                <Ionicons name={icono} size={21} color={color as string} />
              </View>
            ),
        };
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="propiedades" />
      <Tabs.Screen
        name="cobrar"
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/registrar-pago');
          },
        }}
      />
      <Tabs.Screen name="inquilinos" />
      <Tabs.Screen name="ajustes" />
    </Tabs>
  );
}
