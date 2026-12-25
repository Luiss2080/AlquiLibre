import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Aparece, Aviso, Chips, EncabezadoApp, ErrorCarga, EsqueletoLista, FilaDeslizable, Grilla, Hoja, OpcionHoja, Pantalla, useDialogos } from '../../src/components/ui';
import { alternarFavorito, listarFavoritos, quitarFavorito, type Favorito, type TipoFavorito } from '../../src/db/favoritos';
import { volver } from '../../src/lib/navegacion';
import { tipos, vacios } from '../../src/ui/imagenes';
import { useColores } from '../../src/ui/tema';

type Filtro = 'todos' | TipoFavorito;

export default function Favoritos() {
  const colores = useColores();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [lista, setLista] = useState<Favorito[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todos');

  const [errorCarga, setErrorCarga] = useState(false);
  const fallo = (e: unknown) => {
    console.error(e);
    setErrorCarga(true);
  };
  const cargar = useCallback(() => {
    setErrorCarga(false);
    return listarFavoritos(db).then(setLista).catch(fallo);
  }, [db]);
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  function abrir(f: Favorito) {
    if (f.tipo === 'propiedad') router.push({ pathname: '/propiedad/[id]', params: { id: f.id } });
    else router.push({ pathname: '/inquilino/[id]', params: { id: f.id } });
  }

  async function quitar(f: Favorito) {
    await quitarFavorito(db, f.tipo, f.id);
    await cargar();
    dialogos.toast({
      mensaje: `${f.nombre} ya no está en favoritos`,
      tipo: 'info',
      accion: { texto: 'Deshacer', alPresionar: () => alternarFavorito(db, f.tipo, f.id).then(cargar) },
    });
  }

  const visibles = (lista ?? []).filter((f) => filtro === 'todos' || f.tipo === filtro);

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Favoritos" subtitulo="Tus accesos guardados" onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja>
          <Chips<Filtro>
            etiqueta="Filtrar favoritos"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              { valor: 'propiedad', texto: 'Propiedades', icono: 'business-outline' },
              { valor: 'inquilino', texto: 'Inquilinos', icono: 'people-outline' },
            ]}
          />
        </Hoja>
      </Aparece>
      {errorCarga ? (
        <ErrorCarga onReintentar={cargar} />
      ) : lista === null ? (
        <EsqueletoLista />
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.favoritos}
            titulo="Sin favoritos todavía"
            mensaje="Toca la estrella en el detalle de una propiedad o de un inquilino para tenerlo a mano aquí."
          />
        </Aparece>
      ) : (
        <Grilla columnas={2} separacion={12}>
          {visibles.map((f, i) => (
            <Aparece key={`${f.tipo}-${f.id}`} indice={i + 1}>
              <View style={{ borderRadius: 24, backgroundColor: colores.superficie }}>
                <FilaDeslizable radio={24} acciones={[{ texto: 'Quitar', icono: 'star-outline', color: colores.peligro, alPresionar: () => quitar(f) }]}>
                  <Hoja relleno={12}>
                    <OpcionHoja
                      icono={f.tipo === 'propiedad' ? 'business' : 'person'}
                      imagen={f.tipo === 'propiedad' && f.imagen ? tipos[f.imagen] : undefined}
                      texto={f.nombre}
                      detalle={`${f.tipo === 'propiedad' ? 'Propiedad' : 'Inquilino'}${f.detalle ? ` · ${f.detalle}` : ''}`}
                      onPress={() =>
                        dialogos.opciones(f.nombre, [
                          { icono: 'open-outline', texto: 'Abrir', onPress: () => abrir(f) },
                          { icono: 'star-outline', texto: 'Quitar de favoritos', peligro: true, onPress: () => quitar(f) },
                        ])
                      }
                    />
                  </Hoja>
                </FilaDeslizable>
              </View>
            </Aparece>
          ))}
        </Grilla>
      )}
    </Pantalla>
  );
}
