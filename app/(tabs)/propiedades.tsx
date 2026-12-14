import { Text } from 'react-native';

import { Pantalla } from '../../src/components/Pantalla';
import { Tarjeta } from '../../src/components/Tarjeta';

export default function Propiedades() {
  return (
    <Pantalla>
      <Text className="text-ink text-2xl font-bold pt-8">Propiedades</Text>
      <Tarjeta>
        <Text className="text-slate-500">Todavía no hay nada acá. Toca «+» para empezar</Text>
      </Tarjeta>
    </Pantalla>
  );
}
