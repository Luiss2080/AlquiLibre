import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, Linking, Platform, StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, useDialogos } from '../../../src/components/ui';
import { leerDatosDuenio } from '../../../src/db/ajustes';
import { datosDeRecibo } from '../../../src/db/pagos';
import { enlaceWhatsApp } from '../../../src/lib/avisos';
import { formatearMonto } from '../../../src/lib/format';
import { fechaLegible, formatearNumeroRecibo, htmlRecibo, mensajeWhatsApp, textoMetodo, type DatosDuenio, type DatosRecibo } from '../../../src/lib/recibo';
import { marca, recibo as imagenRecibo, vacios } from '../../../src/ui/imagenes';
import { periodoLargo } from '../../../src/ui/formato';
import { colores, espacios } from '../../../src/ui/tokens';
import { volver } from '../../../src/lib/navegacion';

type Datos = DatosRecibo & { telefono: string | null };

export default function Recibo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const { id, nuevo } = useLocalSearchParams<{ id: string; nuevo?: string }>();
  const [d, setD] = useState<Datos | null>(null);
  const [duenio, setDuenio] = useState<DatosDuenio | null>(null);
  const [error, setError] = useState(false);
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    datosDeRecibo(db, Number(id))
      .then(setD)
      .catch((e) => {
        console.error(e);
        setError(true);
      });
    leerDatosDuenio(db).then(setDuenio);
  }, [db, id]);

  async function compartir() {
    if (!d) return;
    setGenerando(true);
    try {
      const html = htmlRecibo(d, duenio ?? undefined);
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `Recibo ${formatearNumeroRecibo(d.numero)}`, UTI: 'com.adobe.pdf' });
      } else {
        await dialogos.avisar({ titulo: 'No disponible', mensaje: 'Este teléfono no permite compartir archivos.', tipo: 'aviso' });
      }
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo generar el PDF', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGenerando(false);
    }
  }

  function whatsapp() {
    if (!d?.telefono) return;
    Linking.openURL(enlaceWhatsApp(d.telefono, mensajeWhatsApp(d))).catch(() =>
      dialogos.avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado.', tipo: 'error' }),
    );
  }

  const encabezado = (
    <EncabezadoApp titulo={d ? `Recibo ${formatearNumeroRecibo(d.numero)}` : 'Recibo'} subtitulo={d ? `${d.inquilino} · ${periodoLargo(d.periodo)}` : undefined} onAtras={() => volver(router)} />
  );

  if (error) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Volver" onAccion={() => volver(router)} />
      </Pantalla>
    );
  }
  if (!d) return <Pantalla encabezado={encabezado}><Cargando /></Pantalla>;

  return (
    <Pantalla
      encabezado={encabezado}
      pie={
        <View style={{ gap: espacios.s }}>
          <BotonDegradado texto={Platform.OS === 'web' ? 'Imprimir o guardar PDF' : 'Compartir PDF'} icono="share-social-outline" onPress={compartir} cargando={generando} />
          {d.telefono ? <BotonContorno texto="Avisar por WhatsApp" icono="logo-whatsapp" onPress={whatsapp} /> : null}
        </View>
      }
    >
      {nuevo ? (
        <Aparece>
          <Hoja relleno={espacios.m} style={estilos.exito}>
            <Ionicons name="checkmark-circle" size={26} color={colores.acento} />
            <Text style={estilos.textoExito}>Pago registrado. Este es su recibo.</Text>
          </Hoja>
        </Aparece>
      ) : null}
      <Aparece indice={1}>
        <Hoja relleno={0} style={estilos.recibo}>
          <View style={estilos.franja}>
            <Image source={imagenRecibo.marca} style={estilos.ondas} resizeMode="cover" />
            <View style={estilos.filaMarca}>
              <Image source={marca.icono} style={estilos.logo} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.app}>AlquiLibre</Text>
                <Text style={estilos.subApp}>Recibo de alquiler</Text>
              </View>
              <Text style={estilos.numero}>{formatearNumeroRecibo(d.numero)}</Text>
            </View>
          </View>
          <View style={{ paddingHorizontal: espacios.l, paddingBottom: espacios.l }}>
            {duenio?.nombre ? <Text style={estilos.duenio}>Propietario: {duenio.nombre}{duenio.ci ? ` · CI ${duenio.ci}` : ''}</Text> : null}
            <FilaDato etiqueta="Fecha" valor={fechaLegible(d.fecha)} />
            <FilaDato etiqueta="Recibí de" valor={d.inquilino} />
            <FilaDato etiqueta="Propiedad" valor={d.propiedad} />
            <FilaDato etiqueta="Período" valor={periodoLargo(d.periodo)} />
            <FilaDato etiqueta="Forma de pago" valor={textoMetodo(d.metodo)} />
            {d.nota ? <FilaDato etiqueta="Nota" valor={d.nota} /> : null}
            {d.registradoPor ? <FilaDato etiqueta="Cobró" valor={d.registradoPor} /> : null}
            <FilaDato etiqueta="Saldo pendiente del período" valor={formatearMonto(d.saldoPendiente)} separador={false} />
            <View style={estilos.total}>
              <Text style={estilos.totalEtiqueta}>Total recibido</Text>
              <Text style={estilos.totalValor}>{formatearMonto(d.monto)}</Text>
            </View>
          </View>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  exito: { flexDirection: 'row', alignItems: 'center', gap: espacios.s, backgroundColor: '#ECFDF5' },
  textoExito: { flex: 1, fontSize: 14.5, fontWeight: '700', color: colores.acentoOscuro },
  recibo: { overflow: 'hidden' },
  franja: { height: 96, justifyContent: 'center', backgroundColor: colores.blanco },
  ondas: { position: 'absolute', right: 0, top: 0, height: 96, width: 384 },
  filaMarca: { flexDirection: 'row', alignItems: 'center', gap: espacios.m, paddingHorizontal: espacios.l },
  logo: { width: 48, height: 48, borderRadius: 14 },
  app: { fontSize: 18, fontWeight: '900', color: colores.profundo },
  subApp: { fontSize: 12.5, color: colores.gris },
  numero: { fontSize: 15, fontWeight: '900', color: colores.blanco, backgroundColor: 'rgba(30,58,138,0.85)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  duenio: { fontSize: 13, color: colores.gris, marginTop: espacios.s },
  total: { marginTop: espacios.m, backgroundColor: colores.fondo, borderRadius: 18, padding: espacios.l, alignItems: 'flex-end' },
  totalEtiqueta: { fontSize: 13, color: colores.gris },
  totalValor: { fontSize: 32, fontWeight: '900', color: colores.profundo },
});
