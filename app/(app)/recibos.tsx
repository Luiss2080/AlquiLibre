import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  Buscador,
  Cargando,
  Chips,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
} from '../../src/components/ui';
import { listarRecibos, type PagoDeLista } from '../../src/db/pagos';
import { coincide, metodoDe } from '../../src/lib/catalogo';
import { formatearMontoCorto } from '../../src/lib/format';
import { periodoDe } from '../../src/lib/pagos';
import { formatearNumeroRecibo } from '../../src/lib/recibo';
import { tipos, vacios } from '../../src/ui/imagenes';
import { fechaCorta, periodoLargo } from '../../src/ui/formato';
import { espacios } from '../../src/ui/tokens';
import { volver } from '../../src/lib/navegacion';

type Filtro = 'todos' | 'mes' | 'efectivo' | 'transferencia' | 'qr';

export default function Recibos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [lista, setLista] = useState<PagoDeLista[] | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');

  useFocusEffect(
    useCallback(() => {
      listarRecibos(db).then(setLista);
    }, [db]),
  );

  const mes = periodoDe();
  const visibles = (lista ?? []).filter(
    (g) =>
      (filtro === 'todos' || (filtro === 'mes' ? g.periodo === mes : g.metodo === filtro)) &&
      coincide(
        busqueda,
        g.inquilino,
        g.propiedad,
        g.recibo_nro,
        g.recibo_nro !== null ? formatearNumeroRecibo(g.recibo_nro) : null,
        g.periodo,
      ),
  );
  // Agrupados por período para leer la lista como un talonario.
  const grupos = visibles.reduce<Record<string, PagoDeLista[]>>((acc, g) => {
    (acc[g.periodo] ??= []).push(g);
    return acc;
  }, {});
  const total = visibles.reduce((t, g) => t + g.monto, 0);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Recibos"
          subtitulo={lista ? `${lista.length} emitidos` : 'Cargando…'}
          onAtras={() => volver(router)}
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador
            valor={busqueda}
            onCambiar={setBusqueda}
            placeholder="Buscar por inquilino, propiedad o número"
          />
          <Chips<Filtro>
            etiqueta="Filtrar recibos"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              { valor: 'mes', texto: 'Este mes' },
              { valor: 'efectivo', texto: 'Efectivo', icono: 'cash-outline' },
              { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal-outline' },
              { valor: 'qr', texto: 'QR', icono: 'qr-code-outline' },
            ]}
          />
          {lista && visibles.length > 0 ? (
            <Text className="text-[13px] text-gris ml-1">
              {visibles.length} recibos · {formatearMontoCorto(total)}
            </Text>
          ) : null}
        </Hoja>
      </Aparece>

      {lista === null ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso
          imagen={vacios.recibos}
          titulo="Todavía no hay recibos"
          mensaje="Cada pago que registres genera un recibo numerado."
          accion="Registrar un pago"
          iconoAccion="cash-outline"
          onAccion={() => router.replace('/registrar-pago')}
        />
      ) : visibles.length === 0 ? (
        <Aviso
          imagen={vacios.busqueda}
          titulo="Sin resultados"
          mensaje="Prueba con otra palabra o cambia el filtro."
        />
      ) : (
        Object.entries(grupos).map(([periodo, pagos], n) => (
          <Aparece key={periodo} indice={n + 1} style={{ gap: espacios.m }}>
            <TituloSeccion
              titulo={periodoLargo(periodo)}
              subtitulo={`${pagos.length} recibos · ${formatearMontoCorto(pagos.reduce((t, g) => t + g.monto, 0))}`}
            />
            <Hoja relleno={espacios.m}>
              {pagos.map((g, i) => (
                <View key={g.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="receipt"
                    imagen={g.tipo ? tipos[g.tipo] : undefined}
                    texto={g.inquilino}
                    detalle={`${g.recibo_nro !== null ? formatearNumeroRecibo(g.recibo_nro) : 'Sin número'} · ${fechaCorta(g.fecha)} · ${metodoDe(g.metodo).texto}`}
                    onPress={() => router.push({ pathname: '/recibo/[id]', params: { id: g.id } })}
                    derecha={
                      <Text className="text-[15px] font-extrabold text-tinta">
                        {formatearMontoCorto(g.monto)}
                      </Text>
                    }
                  />
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
    </Pantalla>
  );
}
