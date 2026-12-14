import { Text } from 'react-native';

import { Pantalla } from '../../src/components/Pantalla';
import { Tarjeta } from '../../src/components/Tarjeta';

export default function Ajustes() {
  return (
    <Pantalla>
      <Text className="text-ink text-2xl font-bold pt-8">Ajustes</Text>
      <Tarjeta>
        <Text className="text-slate-500">Próximamente en la siguiente fase.</Text>
      </Tarjeta>
    </Pantalla>
  );
}
