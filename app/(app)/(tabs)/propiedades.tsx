import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonDegradado,
  BotonRedondo,
  Buscador,
  Cargando,
  Chip,
  Chips,
  EncabezadoApp,
  Hoja,
  Pantalla,
  Pulsa,
} from '../../../src/components/ui';
import { listarPropiedades, type PropiedadConEstado } from '../../../src/db/propiedades';
import { coincide, tipoDe } from '../../../src/lib/catalogo';
import { formatearMontoCorto } from '../../../src/lib/format';
import { usePermiso } from '../../../src/lib/sesion';
import { tipos, vacios } from '../../../src/ui/imagenes';
import { espacios, radios, sombra } from '../../../src/ui/tokens';
import { useColores } from '../../../src/ui/tema';

type Filtro = 'todas' | 'ocupadas' | 'libres';

export default function Propiedades() {
  const colores = useColores();
  const db = useSQLiteContext();
  const router = useRouter();
  const gestiona = usePermiso('gestionarPropiedades');
  const [lista, setLista] = useState<PropiedadConEstado[] | null>(null);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todas');

  const cargar = useCallback(() => {
    setError(false);
    listarPropiedades(db)
      .then(setLista)
      .catch((e) => {
        console.error(e);
        setError(true);
      });
  }, [db]);
  useFocusEffect(cargar);

  const ocupadas = lista?.filter((p) => p.inquilino_vigente).length ?? 0;
  const visibles = (lista ?? []).filter(
    (p) =>
      (filtro === 'todas' || (filtro === 'ocupadas') === !!p.inquilino_vigente) &&
      coincide(busqueda, p.nombre, p.direccion, p.inquilino_vigente, tipoDe(p.tipo).texto),
  );

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          titulo="Mis inmuebles"
          subtitulo={lista ? `${lista.length} registrados · ${ocupadas} ocupados` : 'Cargando…'}
          acciones={
            gestiona ? (
              <BotonRedondo
                icono="add"
                etiqueta="Agregar propiedad"
                onPress={() => router.push('/propiedad-form')}
              />
            ) : null
          }
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador
            valor={busqueda}
            onCambiar={setBusqueda}
            placeholder="Buscar por nombre, dirección o inquilino"
          />
          <Chips<Filtro>
            etiqueta="Filtrar propiedades"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todas', texto: `Todas (${lista?.length ?? 0})` },
              { valor: 'ocupadas', texto: `Ocupadas (${ocupadas})`, icono: 'person' },
              {
                valor: 'libres',
                texto: `Libres (${(lista?.length ?? 0) - ocupadas})`,
                icono: 'key',
              },
            ]}
          />
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso
          imagen={vacios.error}
          titulo="No se pudo cargar"
          mensaje="Inténtalo de nuevo."
          accion="Reintentar"
          iconoAccion="refresh"
          onAccion={cargar}
        />
      ) : lista === null ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso
          imagen={vacios.propiedades}
          titulo="Todavía no hay propiedades"
          mensaje={
            gestiona
              ? 'Agrega tu primer cuarto, casa o local para empezar a cobrar.'
              : 'Tu dueño todavía no cargó propiedades.'
          }
          accion={gestiona ? 'Agregar propiedad' : undefined}
          iconoAccion="add-circle-outline"
          onAccion={() => router.push('/propiedad-form')}
        />
      ) : visibles.length === 0 ? (
        <Aviso
          imagen={vacios.busqueda}
          titulo="Sin resultados"
          mensaje="Prueba con otra palabra o cambia el filtro."
        />
      ) : (
        visibles.map((p, i) => {
          const tipo = tipoDe(p.tipo);
          return (
            <Aparece key={p.id} indice={i + 1}>
              <Pulsa
                onPress={() => router.push({ pathname: '/propiedad/[id]', params: { id: p.id } })}
                accessibilityLabel={`${p.nombre}, ${tipo.texto}, ${p.inquilino_vigente ? `ocupada por ${p.inquilino_vigente}` : 'libre'}, ${formatearMontoCorto(p.monto_mensual)} por mes`}
                style={[estilos.tarjeta, { backgroundColor: colores.superficie }]}
              >
                <View className="w-[76px] h-[76px] rounded-boton bg-celeste-claro items-center justify-center">
                  <Image
                    source={tipos[p.tipo] ?? tipos.departamento}
                    style={estilos.imagen}
                    resizeMode="contain"
                  />
                </View>
                <View className="flex-1 gap-[3px]">
                  <Text className="text-16.5 font-extrabold text-tinta" numberOfLines={1}>
                    {p.nombre}
                  </Text>
                  <Text className="text-12.5 text-gris" numberOfLines={1}>
                    {tipo.texto} · {p.direccion ?? 'Sin dirección'}
                  </Text>
                  <View className="flex-row mt-0.5">
                    <Chip
                      tono={p.inquilino_vigente ? 'exito' : 'aviso'}
                      icono={p.inquilino_vigente ? 'person' : 'key'}
                      texto={p.inquilino_vigente ?? 'Libre'}
                    />
                  </View>
                </View>
                <View className="items-end">
                  <Text className="text-16 font-black text-tinta">
                    {formatearMontoCorto(p.monto_mensual)}
                  </Text>
                  <Text className="text-12.5 text-gris">por mes</Text>
                </View>
              </Pulsa>
            </Aparece>
          );
        })
      )}

      {gestiona && lista && lista.length > 0 ? (
        <BotonDegradado
          texto="Agregar propiedad"
          icono="add-circle-outline"
          onPress={() => router.push('/propiedad-form')}
        />
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radios.tarjeta,
    padding: espacios.m,
    gap: espacios.m,
    ...sombra,
  },
  imagen: { width: 68, height: 68 },
});
