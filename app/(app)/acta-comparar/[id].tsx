import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, Text, View } from 'react-native';

import { Aparece, Aviso, Cargando, EncabezadoApp, ErrorCarga, Hoja, Pantalla, TituloSeccion } from '../../../src/components/ui';
import { listarFotos, obtenerActa } from '../../../src/db/actas';
import { compararActas, type FotoActa } from '../../../src/lib/actas';
import { volver } from '../../../src/lib/navegacion';
import { espacios } from '../../../src/ui/tokens';

function Columna({ titulo, fotos }: { titulo: string; fotos: FotoActa[] }) {
  return (
    <View className="flex-1 gap-2">
      <Text className="text-12.5 font-extrabold uppercase text-gris">{titulo}</Text>
      {fotos.length === 0 ? (
        <View className="aspect-square items-center justify-center rounded-icono bg-fondo">
          <Text className="px-2 text-center text-12.5 text-gris">Sin foto</Text>
        </View>
      ) : (
        fotos.map((f) => (
          <Image key={f.id} source={{ uri: f.uri }} style={{ width: '100%', aspectRatio: 1, borderRadius: 14 }} resizeMode="cover" accessibilityLabel={`Foto de ${titulo.toLowerCase()}`} />
        ))
      )}
    </View>
  );
}

/** Entrega y devolución lado a lado, por ambiente (HU-03 de la propuesta). */
export default function CompararActas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [grupos, setGrupos] = useState<ReturnType<typeof compararActas> | null>(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [e, d] = await Promise.all([obtenerActa(db, Number(id), 'entrega'), obtenerActa(db, Number(id), 'devolucion')]);
      const [fe, fd] = await Promise.all([e ? listarFotos(db, e.id) : [], d ? listarFotos(db, d.id) : []]);
      setGrupos(compararActas(fe, fd));
    } catch (err) {
      console.error(err);
      setError(true);
    }
  }, [db, id]);
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Comparar actas" subtitulo="Entrega y devolución lado a lado" onAtras={() => volver(router)} />}>
      {error ? (
        <ErrorCarga onReintentar={cargar} />
      ) : grupos === null ? (
        <Cargando />
      ) : grupos.length === 0 ? (
        <Aviso icono="images-outline" titulo="Todavía no hay fotos" mensaje="Agrega fotos al acta de entrega y a la de devolución para compararlas." />
      ) : (
        grupos.map((g, n) => (
          <Aparece key={g.ambiente.valor} indice={Math.min(n, 6)} style={{ gap: espacios.m }}>
            <TituloSeccion titulo={g.ambiente.texto} />
            <Hoja relleno={espacios.m}>
              <View className="flex-row gap-3">
                <Columna titulo="Entrega" fotos={g.entrega} />
                <Columna titulo="Devolución" fotos={g.devolucion} />
              </View>
            </Hoja>
          </Aparece>
        ))
      )}
    </Pantalla>
  );
}
