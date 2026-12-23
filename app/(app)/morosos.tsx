import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Aparece, Avatar, Aviso, BotonContorno, BotonDegradado, Cargando, Chip, EncabezadoApp, Hoja, IconoMarca, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { leerPlantilla } from '../../src/db/ajustes';
import { listarCobros, type Cobro } from '../../src/db/pagos';
import { aplicarPlantilla, enlaceWhatsApp } from '../../src/lib/avisos';
import { formatearMonto, formatearMontoCorto } from '../../src/lib/format';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';
import { volver } from '../../src/lib/navegacion';

export default function Morosos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [lista, setLista] = useState<Cobro[] | null>(null);
  const [plantilla, setPlantilla] = useState('');

  useFocusEffect(
    useCallback(() => {
      leerPlantilla(db).then(setPlantilla);
      listarCobros(db).then((c) => setLista(c.filter((x) => x.moroso).sort((a, b) => b.diasAtraso - a.diasAtraso)));
    }, [db]),
  );

  function whatsapp(c: Cobro) {
    if (!c.telefono) return;
    const texto = aplicarPlantilla(plantilla, { nombre: c.nombre, propiedad: c.propiedad, saldo: formatearMonto(c.saldo) });
    Linking.openURL(enlaceWhatsApp(c.telefono, texto)).catch(() =>
      dialogos.avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado.', tipo: 'error' }),
    );
  }

  const total = lista?.reduce((t, c) => t + c.saldo, 0) ?? 0;

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Morosos"
          subtitulo={lista ? (lista.length ? `${lista.length} atrasados este mes` : 'Todos al día') : 'Cargando…'}
          onAtras={() => volver(router)}
        />
      }
    >
      {lista === null ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso imagen={vacios.alDia} titulo="¡Nadie está atrasado!" mensaje="Todos tus inquilinos pagaron lo que vencía este mes." />
      ) : (
        <>
          <Aparece>
            <Hoja acento relleno={espacios.l}>
              <View style={estilos.resumen}>
                <IconoMarca icono="warning" variante="peligro" tamano={52} />
                <View style={{ flex: 1 }}>
                  <Text style={estilos.gris}>Por cobrar este mes</Text>
                  <Text style={estilos.total}>{formatearMontoCorto(total)}</Text>
                </View>
              </View>
            </Hoja>
          </Aparece>
          <TituloSeccion titulo="Atrasados" subtitulo="Del que más debe esperar al que menos" />
          {lista.map((c, i) => (
            <Aparece key={c.inquilinoId} indice={i + 1}>
              <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
                <View style={estilos.fila}>
                  <Avatar nombre={c.nombre} tamano={48} />
                  <View style={{ flex: 1 }}>
                    <Text style={estilos.nombre}>{c.nombre}</Text>
                    <Text style={estilos.gris}>
                      {c.propiedad} · cobra el día {c.diaCobro}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={estilos.saldo}>{formatearMontoCorto(c.saldo)}</Text>
                    <Text style={estilos.gris}>de {formatearMontoCorto(c.montoMensual)}</Text>
                  </View>
                </View>
                <View style={estilos.chips}>
                  <Chip tono="peligro" icono="time" texto={`${c.diasAtraso} ${c.diasAtraso === 1 ? 'día' : 'días'} de atraso`} />
                  {c.saldo < c.montoMensual ? <Chip tono="info" texto="Pago parcial" /> : null}
                  {c.contratoVencido ? <Chip tono="aviso" icono="alert-circle" texto="Contrato vencido" /> : null}
                </View>
                <View style={estilos.botones}>
                  <BotonDegradado
                    texto="Cobrar"
                    icono="cash-outline"
                    variante="acento"
                    style={{ flex: 1 }}
                    onPress={() => router.push({ pathname: '/registrar-pago', params: { inquilinoId: c.inquilinoId } })}
                  />
                  {c.telefono ? <BotonContorno texto="WhatsApp" icono="logo-whatsapp" style={{ flex: 1 }} onPress={() => whatsapp(c)} /> : null}
                </View>
              </Hoja>
            </Aparece>
          ))}
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  resumen: { flexDirection: 'row', alignItems: 'center', gap: espacios.l },
  total: { fontSize: 34, fontWeight: '900', color: colores.peligro },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  nombre: { fontSize: 16, fontWeight: '800', color: colores.tinta },
  gris: { fontSize: 12.5, color: colores.gris },
  saldo: { fontSize: 18, fontWeight: '900', color: colores.peligro },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  botones: { flexDirection: 'row', gap: espacios.s },
});
