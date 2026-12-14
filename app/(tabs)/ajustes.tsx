import { Text, View } from 'react-native';

import { Cabecera } from '../../src/components/Cabecera';
import { Tarjeta } from '../../src/components/Tarjeta';

export default function Ajustes() {
  return (
    <View className="flex-1 bg-surface">
      <Cabecera titulo="Ajustes" subtitulo="Bloqueo, avisos y mensajes" />
      <View className="p-4 gap-3">
        <Tarjeta>
          <Text className="text-ink font-bold text-base">Próximamente</Text>
          <Text className="text-slate-500 mt-1">Aquí podrás activar el PIN, los avisos de cobro y la plantilla de mensaje.</Text>
        </Tarjeta>
      </View>
    </View>
  );
}
