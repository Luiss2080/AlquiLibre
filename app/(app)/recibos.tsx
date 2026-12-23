import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonContorno,
  Buscador,
  Cargando,
  Chips,
  EncabezadoApp,
  ErrorCarga,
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

const POR_PAGINA = 40;

type Filtro = 'todos' | 'mes' | 'efectivo' | 'transferencia' | 'qr';

export default function Recibos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [lista, setLista] = useState<PagoDeLista[] | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');

  const [errorCarga, setErrorCarga] = useState(false);
  const fallo = (e: unknown) => {
    console.error(e);
    setErrorCarga(true);
  };
  const cargar = useCallback(() => {
    setErrorCarga(false);
    listarRecibos(db).then(setLista).catch(fallo);
  }, [db]);
  useFocusEffect(cargar);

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
  // Se pintan de a POR_PAGINA recibos; el contador y el total cuentan todos los filtrados.
  const [limite, setLimite] = useState(POR_PAGINA);
  const filtrosClave = `${filtro}|${busqueda}`;
  const [filtrosPrevios, setFiltrosPrevios] = useState(filtrosClave);
  if (filtrosPrevios !== filtrosClave) {
    setFiltrosPrevios(filtrosClave);
    setLimite(POR_PAGINA);
  }
  const quedan = Math.max(0, visibles.length - limite);
  // Agrupados por período para leer la lista como un talonario.
  const grupos = visibles.slice(0, limite).reduce<Record<string, PagoDeLista[]>>((acc, g) => {
    (acc[g.periodo] ??= []).push(g);
    return acc;
  }, {});
  const total = visibles.reduce((t, g) => t + g.monto, 0);
  // Totales por mes con todos los filtrados (aunque la página muestre solo una parte del mes).
  const porMes = visibles.reduce<Record<string, { n: number; monto: number }>>((acc, g) => {
    const m = (acc[g.periodo] ??= { n: 0, monto: 0 });
    m.n += 1;
    m.monto += g.monto;
    return acc;
  }, {});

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

      {errorCarga ? (
        <ErrorCarga onReintentar={cargar} />
      ) : lista === null ? (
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
          <Aparece key={periodo} indice={Math.min(n + 1, 8)} style={{ gap: espacios.m }}>
            <TituloSeccion
              titulo={periodoLargo(periodo)}
              subtitulo={`${porMes[periodo].n} recibos · ${formatearMontoCorto(porMes[periodo].monto)}`}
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
      {quedan > 0 ? (
        <BotonContorno
          texto={`Mostrar más (quedan ${quedan})`}
          icono="chevron-down"
          onPress={() => setLimite((l) => l + POR_PAGINA)}
        />
      ) : null}
    </Pantalla>
  );
}
