import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Linking, Text, View } from 'react-native';

import {
  Aparece,
  Avatar,
  Aviso,
  BotonContorno,
  BotonDegradado,
  Cargando,
  Chip,
  EncabezadoApp,
  ErrorCarga,
  Hoja,
  IconoMarca,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import { leerPlantilla } from '../../src/db/ajustes';
import { listarCobros, type Cobro } from '../../src/db/pagos';
import { aplicarPlantilla, enlaceWhatsApp } from '../../src/lib/avisos';
import { formatearMonto, formatearMontoCorto } from '../../src/lib/format';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';
import { volver } from '../../src/lib/navegacion';

export default function Morosos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [lista, setLista] = useState<Cobro[] | null>(null);
  const [plantilla, setPlantilla] = useState('');

  const [errorCarga, setErrorCarga] = useState(false);
  const fallo = (e: unknown) => {
    console.error(e);
    setErrorCarga(true);
  };
  const cargar = useCallback(() => {
    setErrorCarga(false);
    leerPlantilla(db).then(setPlantilla).catch(fallo);
    listarCobros(db)
      .then((c) => setLista(c.filter((x) => x.moroso).sort((a, b) => b.diasAtraso - a.diasAtraso)))
      .catch(fallo);
  }, [db]);
  useFocusEffect(cargar);

  function whatsapp(c: Cobro) {
    if (!c.telefono) return;
    const texto = aplicarPlantilla(plantilla, {
      nombre: c.nombre,
      propiedad: c.propiedad,
      saldo: formatearMonto(c.saldo),
    });
    Linking.openURL(enlaceWhatsApp(c.telefono, texto)).catch(() =>
      dialogos.avisar({
        titulo: 'No se pudo abrir WhatsApp',
        mensaje: 'Revisa que esté instalado.',
        tipo: 'error',
      }),
    );
  }

  const total = lista?.reduce((t, c) => t + c.saldo, 0) ?? 0;

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Morosos"
          subtitulo={
            lista
              ? lista.length
                ? `${lista.length} atrasados este mes`
                : 'Todos al día'
              : 'Cargando…'
          }
          onAtras={() => volver(router)}
        />
      }
    >
      {errorCarga ? (
        <ErrorCarga onReintentar={cargar} />
      ) : lista === null ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso
          imagen={vacios.alDia}
          titulo="¡Nadie está atrasado!"
          mensaje="Todos tus inquilinos pagaron lo que vencía este mes."
        />
      ) : (
        <>
          <Aparece>
            <Hoja acento relleno={espacios.l}>
              <View className="flex-row items-center gap-4">
                <IconoMarca icono="warning" variante="peligro" tamano={52} />
                <View style={{ flex: 1 }}>
                  <Text className="text-[12.5px] text-gris">Por cobrar este mes</Text>
                  <Text className="text-[34px] font-black text-peligro">
                    {formatearMontoCorto(total)}
                  </Text>
                </View>
              </View>
            </Hoja>
          </Aparece>
          <TituloSeccion titulo="Atrasados" subtitulo="Del que más debe esperar al que menos" />
          {lista.map((c, i) => (
            <Aparece key={c.inquilinoId} indice={i + 1}>
              <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
                <View className="flex-row items-center gap-3">
                  <Avatar nombre={c.nombre} tamano={48} />
                  <View style={{ flex: 1 }}>
                    <Text className="text-[16px] font-extrabold text-tinta">{c.nombre}</Text>
                    <Text className="text-[12.5px] text-gris">
                      {c.propiedad} · cobra el día {c.diaCobro}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text className="text-[18px] font-black text-peligro">
                      {formatearMontoCorto(c.saldo)}
                    </Text>
                    <Text className="text-[12.5px] text-gris">
                      de {formatearMontoCorto(c.montoMensual)}
                    </Text>
                  </View>
                </View>
                <View className="flex-row flex-wrap gap-1.5">
                  <Chip
                    tono="peligro"
                    icono="time"
                    texto={`${c.diasAtraso} ${c.diasAtraso === 1 ? 'día' : 'días'} de atraso`}
                  />
                  {c.saldo < c.montoMensual ? <Chip tono="info" texto="Pago parcial" /> : null}
                  {c.contratoVencido ? (
                    <Chip tono="aviso" icono="alert-circle" texto="Contrato vencido" />
                  ) : null}
                </View>
                <View className="flex-row gap-2">
                  <BotonDegradado
                    texto="Cobrar"
                    icono="cash-outline"
                    variante="acento"
                    style={{ flex: 1 }}
                    onPress={() =>
                      router.push({
                        pathname: '/registrar-pago',
                        params: { inquilinoId: c.inquilinoId },
                      })
                    }
                  />
                  {c.telefono ? (
                    <BotonContorno
                      texto="WhatsApp"
                      icono="logo-whatsapp"
                      style={{ flex: 1 }}
                      onPress={() => whatsapp(c)}
                    />
                  ) : null}
                </View>
              </Hoja>
            </Aparece>
          ))}
        </>
      )}
    </Pantalla>
  );
}
