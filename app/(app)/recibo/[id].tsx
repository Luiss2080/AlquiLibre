import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, Linking, StyleSheet, Text, View } from 'react-native';

import {
  Aparece,
  Aviso,
  BotonContorno,
  BotonDegradado,
  Cargando,
  EncabezadoApp,
  FilaDato,
  Hoja,
  Pantalla,
  useDialogos,
} from '../../../src/components/ui';
import { leerDatosDuenio } from '../../../src/db/ajustes';
import { datosDeRecibo } from '../../../src/db/pagos';
import { enlaceWhatsApp } from '../../../src/lib/avisos';
import { compartirPdf, TEXTO_COMPARTIR_PDF } from '../../../src/lib/compartir';
import { formatearMonto } from '../../../src/lib/format';
import {
  fechaLegible,
  formatearNumeroRecibo,
  htmlRecibo,
  mensajeWhatsApp,
  textoMetodo,
  type DatosDuenio,
  type DatosRecibo,
} from '../../../src/lib/recibo';
import { marca, recibo as imagenRecibo, vacios } from '../../../src/ui/imagenes';
import { periodoLargo } from '../../../src/ui/formato';
import { espacios } from '../../../src/ui/tokens';
import { useColores } from '../../../src/ui/tema';
import { volver } from '../../../src/lib/navegacion';

type Datos = DatosRecibo & { telefono: string | null };

export default function Recibo() {
  const colores = useColores();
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
      const listo = await compartirPdf(html, `Recibo ${formatearNumeroRecibo(d.numero)}`);
      if (!listo)
        await dialogos.avisar({
          titulo: 'No disponible',
          mensaje: 'Este teléfono no permite compartir archivos.',
          tipo: 'aviso',
        });
    } catch (e) {
      console.error(e);
      await dialogos.avisar({
        titulo: 'No se pudo generar el PDF',
        mensaje: 'Inténtalo de nuevo.',
        tipo: 'error',
      });
    } finally {
      setGenerando(false);
    }
  }

  function whatsapp() {
    if (!d?.telefono) return;
    Linking.openURL(enlaceWhatsApp(d.telefono, mensajeWhatsApp(d))).catch(() =>
      dialogos.avisar({
        titulo: 'No se pudo abrir WhatsApp',
        mensaje: 'Revisa que esté instalado.',
        tipo: 'error',
      }),
    );
  }

  const encabezado = (
    <EncabezadoApp
      titulo={d ? `Recibo ${formatearNumeroRecibo(d.numero)}` : 'Recibo'}
      subtitulo={d ? `${d.inquilino} · ${periodoLargo(d.periodo)}` : undefined}
      onAtras={() => volver(router)}
    />
  );

  if (error) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso
          imagen={vacios.error}
          titulo="No se pudo cargar"
          mensaje="Inténtalo de nuevo."
          accion="Volver"
          onAccion={() => volver(router)}
        />
      </Pantalla>
    );
  }
  if (!d)
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando />
      </Pantalla>
    );

  return (
    <Pantalla
      encabezado={encabezado}
      pie={
        <View style={{ gap: espacios.s }}>
          <BotonDegradado
            texto={TEXTO_COMPARTIR_PDF}
            icono="share-social-outline"
            onPress={compartir}
            cargando={generando}
          />
          {d.telefono ? (
            <BotonContorno texto="Avisar por WhatsApp" icono="logo-whatsapp" onPress={whatsapp} />
          ) : null}
        </View>
      }
    >
      {nuevo ? (
        <Aparece>
          <Hoja relleno={espacios.m} className="flex-row items-center gap-2" style={{ backgroundColor: colores.exitoSuave }}>
            <Ionicons name="checkmark-circle" size={26} color={colores.acento} />
            <Text className="flex-1 text-14.5 font-bold text-acento-oscuro">
              Pago registrado. Este es su recibo.
            </Text>
          </Hoja>
        </Aparece>
      ) : null}
      <Aparece indice={1}>
        <Hoja relleno={0} className="overflow-hidden">
          <View className="h-24 justify-center bg-superficie">
            <Image source={imagenRecibo.marca} style={estilos.ondas} resizeMode="cover" />
            <View className="flex-row items-center gap-3 px-4">
              <Image source={marca.icono} style={estilos.logo} />
              <View style={{ flex: 1 }}>
                <Text className="text-18 font-black text-marca-texto">AlquiLibre</Text>
                <Text className="text-12.5 text-gris">Recibo de alquiler</Text>
              </View>
              <Text className="text-15 font-black text-white bg-[rgba(30,58,138,0.85)] px-2.5 py-1 rounded-pildora overflow-hidden">
                {formatearNumeroRecibo(d.numero)}
              </Text>
            </View>
          </View>
          <View style={{ paddingHorizontal: espacios.l, paddingBottom: espacios.l }}>
            {duenio?.nombre ? (
              <Text className="text-13 text-gris mt-2">
                Propietario: {duenio.nombre}
                {duenio.ci ? ` · CI ${duenio.ci}` : ''}
              </Text>
            ) : null}
            <FilaDato etiqueta="Fecha" valor={fechaLegible(d.fecha)} />
            <FilaDato etiqueta="Recibí de" valor={d.inquilino} />
            <FilaDato etiqueta="Propiedad" valor={d.propiedad} />
            <FilaDato etiqueta="Período" valor={periodoLargo(d.periodo)} />
            <FilaDato etiqueta="Forma de pago" valor={textoMetodo(d.metodo)} />
            {d.nota ? <FilaDato etiqueta="Nota" valor={d.nota} /> : null}
            {d.registradoPor ? <FilaDato etiqueta="Cobró" valor={d.registradoPor} /> : null}
            <FilaDato
              etiqueta="Saldo pendiente del período"
              valor={formatearMonto(d.saldoPendiente)}
              separador={false}
            />
            <View className="mt-3 bg-fondo rounded-boton p-4 items-end">
              <Text className="text-13 text-gris">Total recibido</Text>
              <Text className="text-32 font-black text-marca-texto">
                {formatearMonto(d.monto)}
              </Text>
            </View>
          </View>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  ondas: { position: 'absolute', right: 0, top: 0, height: 96, width: 384 },
  logo: { width: 48, height: 48, borderRadius: 14 },
});
