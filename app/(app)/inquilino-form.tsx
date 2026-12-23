import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonDegradado,
  Campo,
  CampoFecha,
  Chips,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
  FilaFormulario,
} from '../../src/components/ui';
import {
  actualizarInquilino,
  crearInquilino,
  ERROR_OCUPADA,
  obtenerInquilino,
} from '../../src/db/inquilinos';
import { listarPropiedades, type PropiedadConEstado } from '../../src/db/propiedades';
import type { NuevoInquilino } from '../../src/db/tipos';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { tipoDe } from '../../src/lib/catalogo';
import { formatearMontoCorto, hoyISO } from '../../src/lib/format';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { usePermiso } from '../../src/lib/sesion';
import { validarInquilino, type Errores } from '../../src/lib/validacion';
import { tipos, vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';
import { volver } from '../../src/lib/navegacion';

type Form = {
  nombre: string;
  telefono: string;
  dia_cobro: string;
  fecha_ingreso: string;
  garantia: string;
  fin_contrato: string;
};
type Plazo = '6' | '12' | '24' | 'indefinido';

/** Fecha ISO + n meses (un día antes, como en los contratos). */
function sumarMeses(iso: string, meses: number): string {
  const [a, m, d] = iso.split('-').map(Number);
  return hoyISO(new Date(a, m - 1 + meses, d - 1));
}

export default function FormularioInquilino() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const gestiona = usePermiso('gestionarInquilinos');
  const params = useLocalSearchParams<{ propiedadId?: string; id?: string }>();
  const editando = params.id ? Number(params.id) : null;
  const [propiedadId, setPropiedadId] = useState<number | null>(
    params.propiedadId ? Number(params.propiedadId) : null,
  );
  const [propiedades, setPropiedades] = useState<PropiedadConEstado[]>([]);
  const inicial: Form = {
    nombre: '',
    telefono: '',
    dia_cobro: '5',
    fecha_ingreso: hoyISO(),
    garantia: '',
    fin_contrato: '',
  };
  const [f, setF] = useState<Form>(inicial);
  const [original, setOriginal] = useState<Form>(inicial);
  const [errores, setErrores] = useState<Errores<NuevoInquilino>>({});
  const [errorPropiedad, setErrorPropiedad] = useState('');
  const [guardando, setGuardando] = useState(false);
  const set = (k: keyof Form) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const [propiedadOriginal, setPropiedadOriginal] = useState<number | null>(propiedadId);
  const hayCambios = JSON.stringify(f) !== JSON.stringify(original) || propiedadId !== propiedadOriginal;
  const { permitirSalida } = useAvisoCambios(hayCambios);

  useEffect(() => {
    listarPropiedades(db).then(setPropiedades);
    if (editando === null) return;
    obtenerInquilino(db, editando).then((i) => {
      if (!i) return;
      setPropiedadId(i.propiedad_id);
      setPropiedadOriginal(i.propiedad_id);
      const datos = {
        nombre: i.nombre,
        telefono: i.telefono ?? '',
        dia_cobro: String(i.dia_cobro),
        fecha_ingreso: i.fecha_ingreso ?? '',
        garantia: i.garantia ? String(i.garantia) : '',
        fin_contrato: i.fin_contrato ?? '',
      };
      setF(datos);
      setOriginal(datos);
    });
  }, [db, editando]);

  const propiedad = propiedades.find((p) => p.id === propiedadId) ?? null;
  const libres = propiedades.filter((p) => !p.inquilino_vigente);

  function elegirPropiedad() {
    if (libres.length === 0) {
      dialogos.avisar({
        titulo: 'No hay propiedades libres',
        mensaje: 'Agrega una propiedad o da de baja al inquilino actual de alguna.',
        tipo: 'aviso',
      });
      return;
    }
    dialogos.opciones(
      'Elige la propiedad',
      libres.map((p) => ({
        icono: 'business',
        imagen: tipos[p.tipo],
        texto: p.nombre,
        detalle: `${tipoDe(p.tipo).texto} · ${formatearMontoCorto(p.monto_mensual)} por mes`,
        onPress: () => {
          setPropiedadId(p.id);
          setErrorPropiedad('');
          if (!f.garantia) set('garantia')(String(p.monto_mensual));
        },
      })),
    );
  }

  function plazo(p: Plazo) {
    if (p === 'indefinido') return set('fin_contrato')('');
    set('fin_contrato')(sumarMeses(f.fecha_ingreso || hoyISO(), Number(p)));
  }

  async function guardar() {
    const r = validarInquilino(f, propiedadId);
    const sinPropiedad = editando === null && propiedadId === null;
    setErrorPropiedad(sinPropiedad ? 'Elige la propiedad que va a ocupar' : '');
    if (!r.ok) return setErrores(r.errores);
    setErrores({});
    if (sinPropiedad) return;
    setGuardando(true);
    try {
      if (editando === null) await crearInquilino(db, r.datos);
      else await actualizarInquilino(db, editando, r.datos);
      await reprogramarAvisos(db);
      permitirSalida();
      volver(router);
    } catch (e) {
      const ocupada = e instanceof Error && e.message === ERROR_OCUPADA;
      await dialogos.avisar({
        titulo: 'No se pudo guardar',
        mensaje: ocupada ? ERROR_OCUPADA : 'Inténtalo de nuevo.',
        tipo: 'error',
      });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = (
    <EncabezadoApp
      titulo={editando === null ? 'Nuevo inquilino' : 'Editar inquilino'}
      subtitulo={editando === null ? 'Contrato, día de cobro y garantía' : original.nombre}
      onAtras={() => volver(router)}
    />
  );

  if (!gestiona) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso
          icono="lock-closed"
          titulo="Solo el dueño"
          mensaje="Tu cuenta de encargado puede cobrar, pero no crear ni editar contratos."
        />
      </Pantalla>
    );
  }

  if (editando === null && propiedades.length === 0) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso
          imagen={vacios.sinAsignar}
          titulo="Primero, una propiedad"
          mensaje="Para asignar un inquilino necesitas al menos una propiedad."
          accion="Agregar propiedad"
          onAccion={() => router.replace('/propiedad-form')}
        />
      </Pantalla>
    );
  }

  return (
    <Pantalla
      encabezado={encabezado}
      pie={
        <BotonDegradado
          texto={guardando ? 'Guardando…' : 'Guardar inquilino'}
          icono="save-outline"
          onPress={guardar}
          cargando={guardando}
          deshabilitado={!hayCambios}
        />
      }
    >
      <Aparece>
        <Hoja relleno={espacios.m}>
          {propiedad ? (
            <OpcionHoja
              icono="business"
              imagen={tipos[propiedad.tipo]}
              texto={propiedad.nombre}
              detalle={`${tipoDe(propiedad.tipo).texto} · ${formatearMontoCorto(propiedad.monto_mensual)} por mes`}
              onPress={editando === null && !params.propiedadId ? elegirPropiedad : undefined}
            />
          ) : (
            <OpcionHoja
              icono="business-outline"
              texto="Elegir propiedad"
              detalle={`${libres.length} libres`}
              onPress={elegirPropiedad}
            />
          )}
          {errorPropiedad ? (
            <Text className="mb-1.5 ml-3 text-[12.5px] font-semibold text-peligro">
              {errorPropiedad}
            </Text>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Inquilino" />
          <FilaFormulario>
            <Campo
              etiqueta="Nombre completo"
              icono="person-outline"
              value={f.nombre}
              onChangeText={set('nombre')}
              placeholder="Carla Vaca"
              error={errores.nombre}
              autoCapitalize="words"
              maxLength={80}
            />
            <Campo
              etiqueta="Teléfono (opcional)"
              icono="call-outline"
              value={f.telefono}
              onChangeText={set('telefono')}
              keyboardType="phone-pad"
              placeholder="70011223"
              error={errores.telefono}
              ayuda="Para cobrar y mandar recibos por WhatsApp"
            />
          </FilaFormulario>
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Contrato" />
          <FilaFormulario>
            <CampoFecha
              etiqueta="Fecha de ingreso"
              valor={f.fecha_ingreso}
              onCambiar={set('fecha_ingreso')}
              error={errores.fecha_ingreso}
            />
            <CampoFecha
              etiqueta="Fin de contrato (opcional)"
              icono="calendar-clear-outline"
              valor={f.fin_contrato}
              onCambiar={set('fin_contrato')}
              error={errores.fin_contrato}
              opcional
              ayuda={f.fin_contrato ? undefined : 'Sin fecha = indefinido'}
            />
          </FilaFormulario>
          <View className="gap-2">
            <Text className="ml-1 text-[13px] font-bold text-tinta">Plazo rápido</Text>
            <Chips<Plazo>
              etiqueta="Plazo del contrato"
              valor={null}
              onCambiar={plazo}
              opciones={[
                { valor: '6', texto: '6 meses' },
                { valor: '12', texto: '1 año' },
                { valor: '24', texto: '2 años' },
                { valor: 'indefinido', texto: 'Indefinido' },
              ]}
            />
          </View>
          <FilaFormulario>
            <Campo
              etiqueta="Día de cobro (1 a 31)"
              icono="calendar-number-outline"
              value={f.dia_cobro}
              onChangeText={set('dia_cobro')}
              keyboardType="number-pad"
              error={errores.dia_cobro}
              ayuda="En meses cortos se cobra el último día"
              maxLength={2}
            />
            <Campo
              etiqueta="Garantía (Bs, opcional)"
              icono="shield-checkmark-outline"
              value={f.garantia}
              onChangeText={set('garantia')}
              keyboardType="decimal-pad"
              placeholder="0"
              error={errores.garantia}
              ayuda="Es informativa: no se descuenta sola"
            />
          </FilaFormulario>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
