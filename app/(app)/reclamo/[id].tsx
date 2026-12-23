import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonContorno,
  BotonDegradado,
  Chip,
  EncabezadoApp,
  Esqueleto,
  FilaDato,
  Hoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from '../../../src/components/ui';
import { cambiarEstadoReclamo, eliminarReclamo, obtenerReclamo, type EstadoReclamo, type ReclamoDeLista } from '../../../src/db/reclamos';
import { enlaceWhatsApp } from '../../../src/lib/avisos';
import { volver } from '../../../src/lib/navegacion';
import { categoriaDe, ESTADOS_RECLAMO, PRIORIDADES, siguienteEstado } from '../../../src/lib/reclamos';
import { usePermiso } from '../../../src/lib/sesion';
import { fechaCorta } from '../../../src/ui/formato';
import { colores, espacios } from '../../../src/ui/tokens';

const PASOS: EstadoReclamo[] = ['abierto', 'en_curso', 'resuelto'];

export default function DetalleReclamo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const borra = usePermiso('gestionarInquilinos');
  const { id } = useLocalSearchParams<{ id: string }>();
  const [r, setR] = useState<ReclamoDeLista | null | undefined>(undefined);
  const [telefono, setTelefono] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    const dato = await obtenerReclamo(db, Number(id));
    setR(dato);
    if (dato?.inquilino_id) {
      const t = await db.getFirstAsync<{ telefono: string | null }>('SELECT telefono FROM inquilinos WHERE id = ?', dato.inquilino_id);
      setTelefono(t?.telefono ?? null);
    }
  }, [db, id]);
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const encabezado = <EncabezadoApp titulo="Seguimiento" subtitulo="Reclamo de inquilino" onAtras={() => volver(router, '/reclamos')} />;
  if (r === undefined) {
    return (
      <Pantalla encabezado={encabezado}>
        <Hoja style={{ gap: espacios.m }}>
          <Esqueleto alto={22} ancho="60%" />
          <Esqueleto alto={14} />
          <Esqueleto alto={90} radio={16} />
        </Hoja>
      </Pantalla>
    );
  }
  if (r === null) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso icono="help-circle-outline" titulo="No encontramos el reclamo" mensaje="Puede que se haya borrado." accion="Ver reclamos" onAccion={() => router.replace('/reclamos')} />
      </Pantalla>
    );
  }

  const actual = PASOS.indexOf(r.estado);
  const sig = siguienteEstado(r.estado);
  const cat = categoriaDe(r.categoria);

  async function avanzar() {
    if (!r) return;
    await cambiarEstadoReclamo(db, r.id, sig);
    await cargar();
    dialogos.toast({ mensaje: `Estado: ${ESTADOS_RECLAMO[sig].texto}`, accion: { texto: 'Deshacer', alPresionar: () => cambiarEstadoReclamo(db, r.id, r.estado).then(cargar) } });
  }

  async function borrar() {
    if (!r) return;
    const ok = await dialogos.confirmar({ titulo: '¿Borrar este reclamo?', mensaje: 'No se puede recuperar.', peligro: true, textoAceptar: 'Borrar', icono: 'trash-outline' });
    if (!ok) return;
    await eliminarReclamo(db, r.id);
    volver(router, '/reclamos');
  }

  function avisarInquilino() {
    if (!telefono || !r) return;
    const texto = r.estado === 'resuelto' ? `Hola, ya quedó resuelto tu reclamo: ${r.asunto}.` : `Hola, recibimos tu reclamo «${r.asunto}». Estado: ${ESTADOS_RECLAMO[r.estado].texto.toLowerCase()}.`;
    Linking.openURL(enlaceWhatsApp(telefono, texto)).catch(() => dialogos.avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado.', tipo: 'error' }));
  }

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View style={estilos.fila}>
            <View style={estilos.icono}>
              <Ionicons name={cat.icono} size={26} color={colores.secundario} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={estilos.asunto}>{r.asunto}</Text>
              <Text style={estilos.gris}>{cat.texto}</Text>
            </View>
          </View>
          <View style={estilos.chips}>
            <Chip texto={ESTADOS_RECLAMO[r.estado].texto} tono={ESTADOS_RECLAMO[r.estado].tono} icono={ESTADOS_RECLAMO[r.estado].icono} />
            <Chip texto={`Prioridad ${PRIORIDADES[r.prioridad].texto.toLowerCase()}`} tono={PRIORIDADES[r.prioridad].tono} />
          </View>
          {r.detalle ? <Text style={estilos.detalle}>{r.detalle}</Text> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion titulo="Estado" subtitulo={`Actualizado el ${fechaCorta(r.actualizado.slice(0, 10))} a las ${r.actualizado.slice(11, 16)}`} icono="git-commit" />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l}>
          {PASOS.map((p, i) => {
            const hecho = i <= actual;
            return (
              <View key={p} style={estilos.paso}>
                <View style={estilos.columnaPaso}>
                  <View style={[estilos.bola, hecho && estilos.bolaHecha]}>
                    <Ionicons name={hecho ? 'checkmark' : ESTADOS_RECLAMO[p].icono} size={16} color={hecho ? colores.blanco : colores.gris} />
                  </View>
                  {i < PASOS.length - 1 ? <View style={[estilos.linea, i < actual && estilos.lineaHecha]} /> : null}
                </View>
                <View style={{ flex: 1, paddingBottom: i < PASOS.length - 1 ? espacios.l : 0 }}>
                  <Text style={[estilos.textoPaso, !hecho && { color: colores.gris }]}>{ESTADOS_RECLAMO[p].texto}</Text>
                  <Text style={estilos.gris}>
                    {p === 'abierto' ? `Anotado el ${fechaCorta(r.creado.slice(0, 10))}${r.autor ? ` por ${r.autor}` : ''}` : p === 'en_curso' ? 'Alguien ya lo está atendiendo' : 'Arreglado y avisado al inquilino'}
                  </Text>
                </View>
              </View>
            );
          })}
        </Hoja>
      </Aparece>

      <Aparece indice={3}>
        <Hoja relleno={espacios.l} style={{ gap: espacios.s }}>
          <FilaDato etiqueta="Propiedad" valor={r.propiedad ?? 'Sin propiedad'} />
          <FilaDato etiqueta="Inquilino" valor={r.inquilino ?? '—'} />
          <FilaDato etiqueta="Anotado" valor={`${fechaCorta(r.creado.slice(0, 10))} ${r.creado.slice(11, 16)}`} />
        </Hoja>
      </Aparece>

      <Aparece indice={4} style={{ gap: espacios.m }}>
        <BotonDegradado
          texto={r.estado === 'resuelto' ? 'Reabrir reclamo' : `Pasar a «${ESTADOS_RECLAMO[sig].texto}»`}
          icono={ESTADOS_RECLAMO[sig].icono}
          variante="acento"
          onPress={avanzar}
        />
        {telefono ? <BotonContorno texto="Avisar al inquilino por WhatsApp" icono="logo-whatsapp" onPress={avisarInquilino} /> : null}
        {borra ? <BotonContorno texto="Borrar reclamo" icono="trash-outline" peligro onPress={borrar} /> : null}
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  icono: { width: 52, height: 52, borderRadius: 16, backgroundColor: colores.azulClaro, alignItems: 'center', justifyContent: 'center' },
  asunto: { fontSize: 19, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 13, color: colores.gris },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  detalle: { fontSize: 14.5, color: '#334155', lineHeight: 21 },
  paso: { flexDirection: 'row', gap: espacios.m },
  columnaPaso: { alignItems: 'center' },
  bola: { width: 30, height: 30, borderRadius: 15, backgroundColor: colores.linea, alignItems: 'center', justifyContent: 'center' },
  bolaHecha: { backgroundColor: colores.acento },
  linea: { width: 3, flex: 1, backgroundColor: colores.linea, marginVertical: 2, borderRadius: 2 },
  lineaHecha: { backgroundColor: colores.acento },
  textoPaso: { fontSize: 15, fontWeight: '800', color: colores.tinta },
});
