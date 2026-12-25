import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonContorno,
  BotonDegradado,
  Campo,
  Cargando,
  Chip,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import { crearEncargado, eliminarEncargado, ERROR_USUARIO_TOMADO, listarEncargados, restablecerClaveEncargado, type Cuenta } from '../../src/db/cuentas';
import { validarRegistro, type ErroresRegistro, type FormRegistro } from '../../src/lib/cuenta';
import { usePermiso, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { fechaCorta } from '../../src/ui/formato';
import { espacios } from '../../src/ui/tokens';
import { volver } from '../../src/lib/navegacion';

const VACIO: FormRegistro = { nombre: '', usuario: '', clave: '', confirmar: '' };

export default function Equipo() {
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const permitido = usePermiso('gestionarEquipo');
  const [lista, setLista] = useState<Cuenta[] | null>(null);
  const [agregando, setAgregando] = useState(false);
  const [f, setF] = useState<FormRegistro>(VACIO);
  const [errores, setErrores] = useState<ErroresRegistro>({});
  const [reseteando, setReseteando] = useState<Cuenta | null>(null);
  const [nueva, setNueva] = useState('');
  const [errorNueva, setErrorNueva] = useState('');
  const set = (k: keyof FormRegistro) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const cargar = useCallback(() => {
    if (sesion) listarEncargados(sesion.cuentaId).then(setLista);
  }, [sesion]);
  useEffect(cargar, [cargar]);

  async function agregar() {
    const e = validarRegistro(f);
    setErrores(e);
    if (Object.keys(e).length || !sesion) return;
    try {
      await crearEncargado(sesion.cuentaId, f);
      setF(VACIO);
      setAgregando(false);
      cargar();
      await dialogos.avisar({ titulo: 'Encargado agregado', mensaje: `${f.nombre.trim()} ya puede entrar con el usuario «${f.usuario.trim()}».`, tipo: 'exito' });
    } catch (err) {
      if (err instanceof Error && err.message === ERROR_USUARIO_TOMADO) setErrores({ usuario: ERROR_USUARIO_TOMADO });
      else await dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  function opciones(c: Cuenta) {
    dialogos.opciones(c.nombre, [
      { icono: 'key', texto: 'Poner contraseña nueva', detalle: 'Si la olvidó', onPress: () => { setReseteando(c); setNueva(''); setErrorNueva(''); } },
      {
        icono: 'person-remove',
        texto: 'Quitar del equipo',
        detalle: 'Ya no podrá entrar; sus cobros quedan registrados',
        peligro: true,
        onPress: async () => {
          const ok = await dialogos.confirmar({ titulo: `¿Quitar a «${c.nombre}»?`, mensaje: 'Ya no podrá iniciar sesión. Los pagos que registró se conservan.', textoAceptar: 'Quitar', peligro: true, icono: 'person-remove-outline' });
          if (!ok || !sesion) return;
          try {
            await eliminarEncargado(sesion.cuentaId, c.id);
            cargar();
            dialogos.toast({ mensaje: `${c.nombre} ya no está en tu equipo` });
          } catch (e) {
            console.error(e);
            await dialogos.avisar({ titulo: 'No se pudo quitar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
          }
        },
      },
    ]);
  }

  async function guardarNueva() {
    if (nueva.length < 6) return setErrorNueva(nueva ? 'Mínimo 6 caracteres' : 'Completa este campo');
    if (!reseteando || !sesion) return;
    try {
      await restablecerClaveEncargado(sesion.cuentaId, reseteando.id, nueva);
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo cambiar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
      return;
    }
    await dialogos.avisar({ titulo: 'Contraseña cambiada', mensaje: `Dile a ${reseteando.nombre} su contraseña nueva.`, tipo: 'exito' });
    setReseteando(null);
  }

  const encabezado = <EncabezadoApp titulo="Equipo" subtitulo="Encargados de cobro" onAtras={() => volver(router)} />;
  if (!permitido) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso icono="lock-closed" titulo="Solo el dueño" mensaje="El equipo lo administra el dueño de las propiedades." />
      </Pantalla>
    );
  }

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.l} style={{ gap: espacios.s }}>
          <TituloSeccion titulo="¿Qué puede hacer un encargado?" icono="shield-checkmark" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: espacios.s }}>
            <Chip tono="exito" icono="checkmark" texto="Registrar pagos" />
            <Chip tono="exito" icono="checkmark" texto="Emitir recibos" />
            <Chip tono="exito" icono="checkmark" texto="Avisar a morosos" />
            <Chip tono="peligro" icono="close" texto="Crear o borrar propiedades" />
            <Chip tono="peligro" icono="close" texto="Cambiar contratos" />
            <Chip tono="peligro" icono="close" texto="Ver el resumen de ingresos" />
          </View>
        </Hoja>
      </Aparece>

      {lista === null ? (
        <Cargando />
      ) : lista.length === 0 && !agregando ? (
        <Aviso imagen={vacios.equipo} titulo="Todavía no tienes encargados" mensaje="Agrega a la persona que cobra por ti; entra con su propio usuario en este teléfono." accion="Agregar encargado" iconoAccion="person-add-outline" onAccion={() => setAgregando(true)} />
      ) : lista.length > 0 ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {lista.map((c, i) => (
              <View key={c.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja icono="person" variante="acento" texto={c.nombre} detalle={`@${c.usuario} · desde ${fechaCorta(c.creada)}`} onPress={() => opciones(c)} />
              </View>
            ))}
          </Hoja>
        </Aparece>
      ) : null}

      {reseteando ? (
        <Aparece>
          <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
            <TituloSeccion titulo={`Contraseña nueva para ${reseteando.nombre}`} />
            <Campo etiqueta="Contraseña nueva" icono="lock-closed-outline" value={nueva} onChangeText={setNueva} secreto error={errorNueva} placeholder="Mínimo 6 caracteres" />
            <BotonDegradado texto="Guardar contraseña" icono="key-outline" onPress={guardarNueva} />
            <BotonContorno texto="Cancelar" onPress={() => setReseteando(null)} />
          </Hoja>
        </Aparece>
      ) : null}

      {agregando ? (
        <Aparece>
          <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="Nuevo encargado" />
            <Campo etiqueta="Nombre" icono="happy-outline" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} placeholder="Mario Quispe" autoCapitalize="words" />
            <Campo etiqueta="Usuario" icono="person-outline" value={f.usuario} onChangeText={set('usuario')} error={errores.usuario} placeholder="mario.cobros" autoCapitalize="none" autoCorrect={false} />
            <Campo etiqueta="Contraseña" icono="lock-closed-outline" value={f.clave} onChangeText={set('clave')} error={errores.clave} secreto />
            <Campo etiqueta="Repite la contraseña" icono="shield-checkmark-outline" value={f.confirmar} onChangeText={set('confirmar')} error={errores.confirmar} secreto />
            <BotonDegradado texto="Agregar al equipo" icono="person-add-outline" onPress={agregar} />
            <BotonContorno texto="Cancelar" onPress={() => { setAgregando(false); setErrores({}); }} />
          </Hoja>
        </Aparece>
      ) : lista && lista.length > 0 ? (
        <BotonDegradado texto="Agregar encargado" icono="person-add-outline" onPress={() => setAgregando(true)} />
      ) : null}
    </Pantalla>
  );
}
