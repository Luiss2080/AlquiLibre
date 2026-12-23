import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { Aparece, Aviso, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { guardarDatosDuenio, leerDatosDuenio } from '../../src/db/ajustes';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { usePermiso, useSesion } from '../../src/lib/sesion';
import { espacios } from '../../src/ui/tokens';
import { volver } from '../../src/lib/navegacion';

type Form = { nombre: string; telefono: string; ci: string };

export default function DatosRecibo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const permitido = usePermiso('datosRecibo');
  const [f, setF] = useState<Form>({ nombre: '', telefono: '', ci: '' });
  const [original, setOriginal] = useState<Form>({ nombre: '', telefono: '', ci: '' });
  const [errores, setErrores] = useState<Partial<Form>>({});
  const set = (k: keyof Form) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const hayCambios = JSON.stringify(f) !== JSON.stringify(original);
  const { permitirSalida } = useAvisoCambios(hayCambios);

  useEffect(() => {
    leerDatosDuenio(db).then((d) => {
      const datos = { ...d, nombre: d.nombre || sesion?.nombre || '' };
      setF(datos);
      setOriginal(d);
    });
  }, [db, sesion?.nombre]);

  async function guardar() {
    const e: Partial<Form> = {};
    if (!f.nombre.trim()) e.nombre = 'Completa este campo';
    const tel = f.telefono.replace(/[\s-]/g, '');
    if (tel && !/^\d{7,15}$/.test(tel)) e.telefono = 'Teléfono no válido';
    if (f.ci.trim().length > 20) e.ci = 'Máximo 20 caracteres';
    setErrores(e);
    if (Object.keys(e).length) return;
    try {
      await guardarDatosDuenio(db, { ...f, telefono: tel });
    } catch (err) {
      console.error(err);
      await dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
      return;
    }
    setOriginal(f);
    permitirSalida();
    await dialogos.avisar({ titulo: 'Guardado', mensaje: 'Tus datos aparecerán en los recibos nuevos y en los reimpresos.', tipo: 'exito' });
    volver(router);
  }

  const encabezado = <EncabezadoApp titulo="Datos para el recibo" subtitulo="Aparecen en cada PDF" onAtras={() => volver(router)} />;
  if (!permitido) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso icono="lock-closed" titulo="Solo el dueño" mensaje="Los datos del recibo los configura el dueño." />
      </Pantalla>
    );
  }

  return (
    <Pantalla encabezado={encabezado} pie={<BotonDegradado texto="Guardar datos" icono="save-outline" onPress={guardar} deshabilitado={!hayCambios} />}>
      <Aparece>
        <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Propietario" subtitulo="Lo que ve tu inquilino en el recibo" />
          <Campo etiqueta="Nombre completo" icono="person-outline" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} autoCapitalize="words" maxLength={60} />
          <Campo etiqueta="Carnet de identidad (opcional)" icono="id-card-outline" value={f.ci} onChangeText={set('ci')} error={errores.ci} placeholder="1234567 SC" />
          <Campo etiqueta="Teléfono (opcional)" icono="call-outline" value={f.telefono} onChangeText={set('telefono')} keyboardType="phone-pad" error={errores.telefono} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
