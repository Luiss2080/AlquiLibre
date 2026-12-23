import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';

import { Acordeon, Aparece, Aviso, Buscador, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { PREGUNTAS, TEMAS, URL_REPORTAR } from '../../src/lib/ayuda';
import { coincide } from '../../src/lib/catalogo';
import { volver } from '../../src/lib/navegacion';
import { cambiarPreferencia } from '../../src/lib/preferencias';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

export default function Ayuda() {
  const router = useRouter();
  const dialogos = useDialogos();
  const [busqueda, setBusqueda] = useState('');
  const [tema, setTema] = useState('Todos');
  const [abierta, setAbierta] = useState<number | null>(0);

  const visibles = PREGUNTAS.map((p, i) => ({ ...p, i })).filter(
    (p) => (tema === 'Todos' || p.tema === tema) && coincide(busqueda, p.pregunta, p.respuesta, p.tema),
  );

  async function verBienvenida() {
    await cambiarPreferencia('bienvenidaVista', false);
    router.push('/bienvenida');
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Ayuda" subtitulo="Preguntas frecuentes y soporte" onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar una duda" />
          <Chips etiqueta="Temas" valor={tema} onCambiar={setTema} opciones={['Todos', ...TEMAS].map((t) => ({ valor: t, texto: t }))} />
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion titulo="Preguntas frecuentes" subtitulo={`${visibles.length} respuestas`} icono="help-circle" />
      </Aparece>
      <Aparece indice={2}>
        {visibles.length === 0 ? (
          <Aviso imagen={vacios.ayuda} titulo="No encontramos esa duda" mensaje="Prueba con otra palabra o escríbenos desde «Reportar un problema»." />
        ) : (
          <Hoja relleno={espacios.l}>
            {visibles.map((p) => (
              <Acordeon key={p.i} pregunta={p.pregunta} respuesta={p.respuesta} abierto={abierta === p.i} onAlternar={() => setAbierta((a) => (a === p.i ? null : p.i))} />
            ))}
          </Hoja>
        )}
      </Aparece>

      <Aparece indice={3}>
        <TituloSeccion titulo="¿Necesitas más ayuda?" />
      </Aparece>
      <Aparece indice={4}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="construct" variante="acento" texto="Reclamos de inquilinos" detalle="Anota pedidos y sigue su estado" onPress={() => router.push('/reclamos')} />
          <Separador />
          <OpcionHoja
            icono="bug"
            texto="Reportar un problema de la app"
            detalle="Abre la página de soporte en el navegador"
            onPress={() => Linking.openURL(URL_REPORTAR).catch(() => dialogos.avisar({ titulo: 'Sin conexión', mensaje: 'Necesitas internet para abrir la página de soporte.', tipo: 'aviso' }))}
          />
          <Separador />
          <OpcionHoja icono="play-circle" texto="Ver la bienvenida otra vez" detalle="Los 3 pasos del inicio" onPress={verBienvenida} />
          <Separador />
          <OpcionHoja icono="information-circle" texto="Acerca de AlquiLibre" detalle="Versión, términos y privacidad" onPress={() => router.push('/acerca')} />
        </Hoja>
      </Aparece>
      <Text style={estilos.nota}>AlquiLibre funciona sin internet. Para el soporte en línea sí necesitas conexión.</Text>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  nota: { fontSize: 12.5, color: colores.gris, textAlign: 'center' },
});
