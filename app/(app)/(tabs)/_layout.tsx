import { Tabs, useRouter } from 'expo-router';

import { BarraInferior, type Pestana } from '../../../src/components/ui';
import { usePermiso } from '../../../src/lib/sesion';

const PESTANAS: Record<string, Pestana> = {
  index: { icono: 'home-outline', iconoActivo: 'home', titulo: 'Inicio' },
  propiedades: { icono: 'business-outline', iconoActivo: 'business', titulo: 'Inmuebles' },
  cobrar: { icono: 'cash', iconoActivo: 'cash', titulo: 'Cobrar' },
  inquilinos: { icono: 'people-outline', iconoActivo: 'people', titulo: 'Inquilinos' },
  ajustes: { icono: 'settings-outline', iconoActivo: 'settings', titulo: 'Ajustes' },
};

export default function TabsLayout() {
  const router = useRouter();
  const cobra = usePermiso('registrarPagos');
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <BarraInferior {...props} pestanas={PESTANAS} central={cobra ? 'cobrar' : undefined} onCentral={() => router.push('/registrar-pago')} />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="propiedades" />
      <Tabs.Screen name="cobrar" />
      <Tabs.Screen name="inquilinos" />
      <Tabs.Screen name="ajustes" />
    </Tabs>
  );
}
