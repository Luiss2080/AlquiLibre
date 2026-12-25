import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonContorno,
  BotonDegradado,
  Campo,
  EncabezadoApp,
  Hoja,
  Pantalla,
  Pulsa,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import {
  actualizarPropiedad,
  crearPropiedad,
  eliminarPropiedad,
  listarPropiedades,
  obtenerPropiedad,
} from '../../src/db/propiedades';
import type { NuevoPropiedad } from '../../src/db/tipos';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { periodoSiguiente } from '../../src/lib/alquiler';
import { TIPOS_PROPIEDAD } from '../../src/lib/catalogo';
import { formatearMonto } from '../../src/lib/format';
import { usePermiso } from '../../src/lib/sesion';
import { aNumero, nombreRepetido, validarPropiedad, type Errores } from '../../src/lib/validacion';
import { periodoCorto } from '../../src/ui/formato';
import { tipos } from '../../src/ui/imagenes';
import { colores, espacios, radios } from '../../src/ui/tokens';
import { useColores } from '../../src/ui/tema';
import { volver } from '../../src/lib/navegacion';

type Form = { nombre: string; direccion: string; monto: string; tipo: string };
const VACIO: Form = { nombre: '', direccion: '', monto: '', tipo: 'departamento' };

export default function FormularioPropiedad() {
  const colores = useColores();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const gestiona = usePermiso('gestionarPropiedades');
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = id ? Number(id) : null;
  const [f, setF] = useState<Form>(VACIO);
  const [original, setOriginal] = useState<Form>(VACIO);
  const [errores, setErrores] = useState<Errores<NuevoPropiedad>>({});
  const [guardando, setGuardando] = useState(false);
  const [montoVigente, setMontoVigente] = useState<number | null>(null);
  const [ocupada, setOcupada] = useState(false);
  const set = (k: keyof Form) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const hayCambios = JSON.stringify(f) !== JSON.stringify(original);
  const { permitirSalida } = useAvisoCambios(hayCambios);

  useEffect(() => {
    if (editando === null) return;
    obtenerPropiedad(db, editando).then(async (p) => {
      if (!p) return;
      const datos = {
        nombre: p.nombre,
        direccion: p.direccion ?? '',
        // Si hay un cambio programado se muestra ese monto: es el último que decidiste.
        monto: String(p.monto_nuevo ?? p.monto_mensual),
        tipo: p.tipo,
      };
      setF(datos);
      setOriginal(datos);
      setMontoVigente(p.monto_mensual);
      setOcupada(!!(await listarPropiedades(db)).find((x) => x.id === p.id)?.inquilino_vigente);
    });
  }, [db, editando]);

  const montoForm = aNumero(f.monto);
  const ayudaMonto =
    ocupada && montoVigente !== null && !Number.isNaN(montoForm) && montoForm > 0 && montoForm !== montoVigente
      ? `Tiene inquilino: este mes se cobra ${formatearMonto(montoVigente)} y el nuevo monto aplica desde ${periodoCorto(periodoSiguiente())}`
      : 'Si la propiedad tiene inquilino, un cambio de monto aplica desde el próximo mes';

  async function guardar() {
    const r = validarPropiedad({
      nombre: f.nombre,
      direccion: f.direccion,
      monto_mensual: f.monto,
      tipo: f.tipo,
    });
    if (!r.ok) return setErrores(r.errores);
    const existentes = await listarPropiedades(db).catch(() => []);
    if (nombreRepetido(r.datos.nombre, existentes, editando)) {
      return setErrores({ nombre: 'Ya tienes una propiedad con ese nombre' });
    }
    setErrores({});
    setGuardando(true);
    try {
      if (editando === null) await crearPropiedad(db, r.datos);
      else await actualizarPropiedad(db, editando, r.datos);
      permitirSalida();
      volver(router);
    } catch (e) {
      console.error(e);
      await dialogos.avisar({
        titulo: 'No se pudo guardar',
        mensaje: 'Inténtalo de nuevo.',
        tipo: 'error',
      });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    const ok = await dialogos.confirmar({
      titulo: `¿Borrar «${original.nombre}»?`,
      mensaje: 'No se puede deshacer.',
      textoAceptar: 'Borrar',
      icono: 'trash-outline',
      peligro: true,
    });
    if (!ok || editando === null) return;
    try {
      await eliminarPropiedad(db, editando);
      permitirSalida();
      router.dismissTo('/propiedades');
    } catch (e) {
      await dialogos.avisar({
        titulo: 'No se puede borrar',
        mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.',
        tipo: 'aviso',
      });
    }
  }

  const encabezado = (
    <EncabezadoApp
      titulo={editando === null ? 'Nueva propiedad' : 'Editar propiedad'}
      subtitulo={editando === null ? 'Cuarto, casa, local u oficina' : original.nombre}
      onAtras={() => volver(router)}
    />
  );

  if (!gestiona) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso
          icono="lock-closed"
          titulo="Solo el dueño"
          mensaje="Tu cuenta de encargado puede cobrar, pero no crear ni editar propiedades."
        />
      </Pantalla>
    );
  }

  return (
    <Pantalla
      encabezado={encabezado}
      pie={
        <BotonDegradado
          texto={guardando ? 'Guardando…' : 'Guardar propiedad'}
          icono="save-outline"
          onPress={guardar}
          cargando={guardando}
          deshabilitado={!hayCambios}
        />
      }
    >
      <Aparece>
        <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
          <TituloSeccion titulo="Tipo de propiedad" subtitulo="Elige del catálogo" />
          <View
            className="flex-row flex-wrap gap-2 justify-between"
            accessibilityRole="radiogroup"
            accessibilityLabel="Tipo de propiedad"
          >
            {TIPOS_PROPIEDAD.map((t) => {
              const activo = f.tipo === t.valor;
              return (
                <Pulsa
                  key={t.valor}
                  onPress={() => set('tipo')(t.valor)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: activo }}
                  accessibilityLabel={t.texto}
                  style={[[estilos.opcion, { borderColor: colores.linea, backgroundColor: colores.superficie }], activo && [estilos.opcionActiva, { backgroundColor: colores.suave }]]}
                >
                  <Image source={tipos[t.valor]} style={estilos.imagen} resizeMode="contain" />
                  <Text
                    className="text-12 font-extrabold text-tinta mt-0.5"
                    style={activo && { color: colores.secundario }}
                    numberOfLines={1}
                  >
                    {t.texto}
                  </Text>
                </Pulsa>
              );
            })}
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Datos" />
          <Campo
            etiqueta="Nombre"
            icono="home-outline"
            value={f.nombre}
            onChangeText={set('nombre')}
            placeholder="Depto 3B"
            error={errores.nombre}
            maxLength={80}
          />
          <Campo
            etiqueta="Dirección (opcional)"
            icono="location-outline"
            value={f.direccion}
            onChangeText={set('direccion')}
            placeholder="Calle y número"
            error={errores.direccion}
            maxLength={80}
          />
          <Campo
            etiqueta="Alquiler mensual (Bs)"
            icono="cash-outline"
            value={f.monto}
            onChangeText={set('monto')}
            keyboardType="decimal-pad"
            placeholder="1500"
            error={errores.monto_mensual}
            ayuda={ayudaMonto}
          />
        </Hoja>
      </Aparece>
      {editando !== null ? (
        <BotonContorno texto="Borrar propiedad" icono="trash-outline" peligro onPress={borrar} />
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  opcion: {
    width: '31.5%',
    alignItems: 'center',
    paddingVertical: espacios.s,
    paddingHorizontal: 4,
    borderRadius: radios.boton,
    borderWidth: 2,
  },
  opcionActiva: { borderColor: colores.secundario,},
  imagen: { width: 72, height: 72 },
});
