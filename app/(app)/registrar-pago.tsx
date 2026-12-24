import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonDegradado,
  Buscador,
  Campo,
  Cargando,
  Chip,
  Chips,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
  CampoFecha,
  FilaFormulario,
} from '../../src/components/ui';
import { SeccionPeriodo } from '../../src/components/pagos/SeccionPeriodo';
import { listarCobros, registrarPago, saldoDe, type Cobro } from '../../src/db/pagos';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { coincide, METODOS_PAGO } from '../../src/lib/catalogo';
import { formatearMontoCorto, hoyISO } from '../../src/lib/format';
import { periodoDe, validarPago, type ErroresPago } from '../../src/lib/pagos';
import { useSesion } from '../../src/lib/sesion';
import { tipos, vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';
import { volver } from '../../src/lib/navegacion';

export default function RegistrarPago() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const params = useLocalSearchParams<{ inquilinoId?: string }>();
  const [cobros, setCobros] = useState<Cobro[] | null>(null);
  const [elegido, setElegido] = useState<number | null>(
    params.inquilinoId ? Number(params.inquilinoId) : null,
  );
  const [busqueda, setBusqueda] = useState('');
  const [periodo, setPeriodo] = useState(periodoDe());
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState(hoyISO());
  const [metodo, setMetodo] = useState<string>('efectivo');
  const [nota, setNota] = useState('');
  const [saldoLeido, setSaldoLeido] = useState<{ clave: string; valor: number } | null>(null);
  const [errores, setErrores] = useState<ErroresPago>({});
  const [guardando, setGuardando] = useState(false);
  const { permitirSalida } = useAvisoCambios(
    elegido !== null && (nota.trim() !== '' || metodo !== 'efectivo'),
  );

  useEffect(() => {
    listarCobros(db).then(setCobros);
  }, [db]);

  const cobro = cobros?.find((c) => c.inquilinoId === elegido) ?? null;

  // El saldo se lee de la base para el inquilino y período elegidos; si el período no es válido, no hay saldo.
  const clave =
    cobro && /^\d{4}-\d{2}$/.test(periodo.trim()) ? `${cobro.inquilinoId}|${periodo.trim()}` : '';
  const saldo = saldoLeido && saldoLeido.clave === clave ? saldoLeido.valor : null;

  useEffect(() => {
    if (!cobro || !clave) return;
    saldoDe(db, cobro.inquilinoId, cobro.montoMensual, periodo.trim()).then((s) => {
      setSaldoLeido({ clave, valor: s });
      setMonto(s > 0 ? String(s) : '');
    });
  }, [db, cobro, periodo, clave]);

  async function guardar() {
    if (!cobro) return;
    const r = validarPago({ periodo, monto, fecha, saldo: saldo ?? 0 });
    if (!r.ok) return setErrores(r.errores);
    setErrores({});
    setGuardando(true);
    try {
      const id = await registrarPago(
        db,
        {
          inquilino_id: cobro.inquilinoId,
          periodo: periodo.trim(),
          monto: r.monto,
          fecha: fecha.trim(),
          recibo_nro: null,
          metodo,
          nota: nota.trim() || null,
          registrado_por: sesion?.nombre ?? null,
        },
        cobro.montoMensual,
      );
      permitirSalida();
      router.replace({ pathname: '/recibo/[id]', params: { id, nuevo: '1' } });
    } catch (e) {
      await dialogos.avisar({
        titulo: 'No se pudo guardar',
        mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.',
        tipo: 'error',
      });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Cobrar alquiler"
      subtitulo="Se emite el recibo numerado al guardar"
      onAtras={() => volver(router)}
    />
  );

  if (cobros === null)
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando />
      </Pantalla>
    );
  if (cobros.length === 0) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso
          imagen={vacios.sinAsignar}
          titulo="Nadie a quien cobrar"
          mensaje="Primero asigna un inquilino a una propiedad para registrar pagos."
          accion="Ir a mis inmuebles"
          iconoAccion="business-outline"
          onAccion={() => router.replace('/propiedades')}
        />
      </Pantalla>
    );
  }

  const ordenados = [...cobros].sort(
    (a, b) => Number(b.moroso) - Number(a.moroso) || b.saldo - a.saldo,
  );
  const visibles = ordenados.filter((c) => coincide(busqueda, c.nombre, c.propiedad));

  return (
    <Pantalla
      encabezado={encabezado}
      pie={
        cobro ? (
          <BotonDegradado
            texto={guardando ? 'Guardando…' : 'Guardar y emitir recibo'}
            icono="receipt-outline"
            variante="acento"
            onPress={guardar}
            cargando={guardando}
          />
        ) : undefined
      }
    >
      <Aparece>
        <Hoja relleno={espacios.m} style={{ gap: espacios.s }}>
          {cobro ? (
            <>
              <OpcionHoja
                icono="person"
                imagen={tipos[cobro.tipo]}
                texto={cobro.nombre}
                detalle={`${cobro.propiedad} · ${formatearMontoCorto(cobro.montoMensual)} por mes`}
                derecha={
                  <Pressable
                    onPress={() => setElegido(null)}
                    accessibilityRole="button"
                    accessibilityLabel="Cambiar de inquilino"
                    className="rounded-full bg-azul-claro px-3 py-1.5"
                  >
                    <Text className="text-13 font-extrabold text-enlace">Cambiar</Text>
                  </Pressable>
                }
              />
            </>
          ) : (
            <>
              <View style={{ paddingHorizontal: 4, paddingTop: 4, gap: espacios.m }}>
                <TituloSeccion titulo="¿Quién paga?" subtitulo="Primero los atrasados" />
                <Buscador
                  valor={busqueda}
                  onCambiar={setBusqueda}
                  placeholder="Buscar inquilino o propiedad"
                />
              </View>
              {visibles.map((c, i) => (
                <View key={c.inquilinoId}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="person"
                    imagen={tipos[c.tipo]}
                    texto={c.nombre}
                    detalle={`${c.propiedad} · saldo ${formatearMontoCorto(c.saldo)}`}
                    onPress={() => setElegido(c.inquilinoId)}
                    derecha={
                      c.moroso ? (
                        <Chip tono="peligro" texto="Atrasado" />
                      ) : c.saldo === 0 ? (
                        <Chip tono="exito" texto="Al día" />
                      ) : (
                        <Chip tono="aviso" texto="Pendiente" />
                      )
                    }
                  />
                </View>
              ))}
              {visibles.length === 0 ? (
                <Aviso plano imagen={vacios.busqueda} mensaje="Nadie coincide con la búsqueda." />
              ) : null}
            </>
          )}
        </Hoja>
      </Aparece>

      {cobro ? (
        <>
          <SeccionPeriodo
            periodo={periodo}
            setPeriodo={setPeriodo}
            error={errores.periodo}
            saldo={saldo}
          />

          <Aparece indice={2}>
            <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Pago" />
              <FilaFormulario>
                <Campo
                  etiqueta="Monto (Bs)"
                  icono="cash-outline"
                  value={monto}
                  onChangeText={setMonto}
                  keyboardType="decimal-pad"
                  error={errores.monto}
                  ayuda="Puede ser parcial: el resto queda pendiente"
                />
                <CampoFecha
                  etiqueta="Fecha del pago"
                  icono="today-outline"
                  valor={fecha}
                  onCambiar={setFecha}
                  error={errores.fecha}
                />
              </FilaFormulario>
              <View className="gap-2">
                <Text className="ml-1 text-13 font-bold text-tinta">Forma de pago</Text>
                <Chips
                  etiqueta="Forma de pago"
                  valor={metodo}
                  onCambiar={setMetodo}
                  opciones={METODOS_PAGO.map((m) => ({
                    valor: m.valor,
                    texto: m.texto,
                    icono: m.icono,
                  }))}
                />
              </View>
              <Campo
                etiqueta="Nota (opcional)"
                icono="create-outline"
                value={nota}
                onChangeText={setNota}
                placeholder="Ej.: pagó con billetes de 100"
                multiline
                maxLength={140}
              />
            </Hoja>
          </Aparece>
        </>
      ) : null}
    </Pantalla>
  );
}
