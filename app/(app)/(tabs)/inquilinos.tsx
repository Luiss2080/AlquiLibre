import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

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
  ErrorCarga,
  Hoja,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
} from '../../../src/components/ui';
import { listarInquilinos, type InquilinoConPropiedad } from '../../../src/db/inquilinos';
import { listarCobros, type Cobro } from '../../../src/db/pagos';
import { coincide } from '../../../src/lib/catalogo';
import { diasParaVencer } from '../../../src/lib/pagos';
import { usePermiso } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { fechaCorta } from '../../../src/ui/formato';
import { espacios } from '../../../src/ui/tokens';

type Filtro = 'vigentes' | 'anteriores' | 'todos';

function estado(i: InquilinoConPropiedad, c: Cobro | undefined) {
  if (i.fecha_baja) return <Chip tono="neutro" texto="De baja" />;
  if (c?.moroso) return <Chip tono="peligro" icono="warning" texto={`${c.diasAtraso} d atraso`} />;
  const d = diasParaVencer(i.fin_contrato);
  if (d !== null && d <= 30) return <Chip tono="aviso" texto={d < 0 ? 'Vencido' : 'Por vencer'} />;
  return <Chip tono="exito" icono="checkmark" texto="Al día" />;
}

export default function Inquilinos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const gestiona = usePermiso('gestionarInquilinos');
  const [lista, setLista] = useState<InquilinoConPropiedad[] | null>(null);
  const [cobros, setCobros] = useState<Map<number, Cobro>>(new Map());
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('vigentes');

  const [errorCarga, setErrorCarga] = useState(false);
  const fallo = (e: unknown) => {
    console.error(e);
    setErrorCarga(true);
  };
  const cargar = useCallback(() => {
    setErrorCarga(false);
    listarInquilinos(db).then(setLista).catch(fallo);
    listarCobros(db)
      .then((cs) => setCobros(new Map(cs.map((c) => [c.inquilinoId, c]))))
      .catch(fallo);
  }, [db]);
  useFocusEffect(cargar);

  const vigentes = lista?.filter((i) => !i.fecha_baja).length ?? 0;
  const visibles = (lista ?? []).filter(
    (i) =>
      (filtro === 'todos' || (filtro === 'vigentes') === !i.fecha_baja) &&
      coincide(busqueda, i.nombre, i.propiedad, i.telefono),
  );

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          titulo="Inquilinos"
          subtitulo={lista ? `${vigentes} con contrato vigente` : 'Cargando…'}
          acciones={gestiona ? <BotonRedondo icono="person-add" etiqueta="Nuevo inquilino" onPress={() => router.push('/inquilino-form')} /> : null}
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre, propiedad o teléfono" />
          <Chips<Filtro>
            etiqueta="Filtrar inquilinos"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'vigentes', texto: `Vigentes (${vigentes})` },
              { valor: 'anteriores', texto: `Anteriores (${(lista?.length ?? 0) - vigentes})` },
              { valor: 'todos', texto: 'Todos' },
            ]}
          />
        </Hoja>
      </Aparece>

      {errorCarga ? (
        <ErrorCarga onReintentar={cargar} />
      ) : lista === null ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso
          imagen={vacios.inquilinos}
          titulo="Todavía no hay inquilinos"
          mensaje={gestiona ? 'Asigna el primero a una de tus propiedades.' : 'Tu dueño todavía no cargó inquilinos.'}
          accion={gestiona ? 'Agregar inquilino' : undefined}
          iconoAccion="person-add-outline"
          onAccion={() => router.push('/inquilino-form')}
        />
      ) : visibles.length === 0 ? (
        <Aviso imagen={vacios.busqueda} titulo="Sin resultados" mensaje="Prueba con otra palabra o cambia el filtro." />
      ) : (
        <Aparece indice={1}>
          <TituloSeccion titulo={filtro === 'anteriores' ? 'Contratos terminados' : 'Contratos'} subtitulo={`${visibles.length} en la lista`} />
          <Hoja relleno={espacios.m} style={{ marginTop: espacios.m }}>
            {visibles.map((i, n) => (
              <View key={i.id}>
                {n > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono={i.fecha_baja ? 'person-outline' : 'person'}
                  variante={i.fecha_baja ? 'oscuro' : 'marca'}
                  texto={i.nombre}
                  detalle={
                    i.fecha_baja
                      ? `${i.propiedad ?? 'Sin propiedad'} · se fue el ${fechaCorta(i.fecha_baja)}`
                      : `${i.propiedad ?? 'Sin propiedad'} · cobra el día ${i.dia_cobro}`
                  }
                  onPress={() => router.push({ pathname: '/inquilino/[id]', params: { id: i.id } })}
                  derecha={estado(i, cobros.get(i.id))}
                />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}

      {gestiona && lista && lista.length > 0 ? (
        <BotonDegradado texto="Nuevo inquilino" icono="person-add-outline" onPress={() => router.push('/inquilino-form')} />
      ) : null}
    </Pantalla>
  );
}
