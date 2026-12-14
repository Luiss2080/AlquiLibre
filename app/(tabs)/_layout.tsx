import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { useEffect, useState } from 'react';

import { hayPin } from '../../src/lib/bloqueo';
import { estaDesbloqueado } from '../../src/estado-bloqueo';
import { colores } from '../../src/theme';

const ICONOS = {
  index: ['home', 'Inicio'],
  propiedades: ['business', 'Propiedades'],
  inquilinos: ['people', 'Inquilinos'],
  ajustes: ['settings', 'Ajustes'],
} as const;

export default function TabsLayout() {
  const [revisado, setRevisado] = useState(false);
  const [debeBloquear, setDebeBloquear] = useState(false);

  useEffect(() => {
    hayPin().then((tiene) => {
      setDebeBloquear(tiene && !estaDesbloqueado());
      setRevisado(true);
    });
  }, []);

  if (!revisado) return null;
  if (debeBloquear) return <Redirect href="/bloqueo" />;

  return (
    <Tabs
      screenOptions={({ route }) => {
        const [icono, titulo] = ICONOS[route.name as keyof typeof ICONOS];
        return {
          headerShown: false,
          title: titulo,
          tabBarActiveTintColor: colores.blanco,
          tabBarInactiveTintColor: '#bfdbfe',
          tabBarActiveBackgroundColor: colores.primario,
          tabBarItemStyle: { borderRadius: 18, marginVertical: 6, marginHorizontal: 4 },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          tabBarStyle: {
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 16,
            height: 68,
            borderRadius: 24,
            backgroundColor: colores.profundo,
            borderTopWidth: 0,
            elevation: 8,
          },
          tabBarIcon: ({ color, size }) => <Ionicons name={icono} size={size} color={color as string} />,
        };
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="propiedades" />
      <Tabs.Screen name="inquilinos" />
      <Tabs.Screen name="ajustes" />
    </Tabs>
  );
}
