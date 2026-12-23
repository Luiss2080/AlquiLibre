import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Acordeon, Aparece, Chips, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion } from '../../src/components/ui';
import { volver } from '../../src/lib/navegacion';
import { marca } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

type Doc = 'terminos' | 'privacidad';

const TERMINOS: [string, string][] = [
  ['Uso de la app', 'AlquiLibre te ayuda a llevar tus alquileres: propiedades, inquilinos, cobros, recibos y avisos. Eres responsable de que los datos que cargas sean correctos.'],
  ['Recibos', 'Los recibos en PDF son comprobantes entre tú y tu inquilino. No reemplazan una factura ni otros documentos que exija la ley de tu país.'],
  ['Sin garantía', 'La app se entrega «tal cual», bajo licencia MIT. Haz respaldos con frecuencia: si pierdes o reinicias el teléfono sin respaldo, los datos no se pueden recuperar.'],
  ['Cuentas', 'Las cuentas son locales. El dueño decide quién entra como encargado de cobros y puede quitarle el acceso cuando quiera.'],
];
const PRIVACIDAD: [string, string][] = [
  ['Qué datos se guardan', 'Nombres, teléfonos, montos, fechas y notas que tú escribes, y la foto de perfil si eliges una. Todo queda en una base de datos dentro de este teléfono.'],
  ['Qué se envía a internet', 'Nada. La app no tiene servidores ni publicidad. Solo sale información cuando tú compartes un recibo, un CSV o un respaldo, o abres WhatsApp.'],
  ['Contraseñas', 'Se guardan cifradas con SHA-256 y sal, nunca en texto plano. «Recordarme» guarda solo el número de tu cuenta.'],
  ['Borrar tus datos', 'Desinstalar la app borra todo. Si quieres conservar algo, crea un respaldo antes.'],
];

export default function Acerca() {
  const router = useRouter();
  const [doc, setDoc] = useState<Doc>('terminos');
  const [abierta, setAbierta] = useState<number | null>(0);
  const version = Constants.expoConfig?.version ?? '1.0.0';
  const lista = doc === 'terminos' ? TERMINOS : PRIVACIDAD;

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Acerca de" subtitulo="Versión, términos y privacidad" onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={estilos.marca}>
          <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
          <Text style={estilos.app}>AlquiLibre</Text>
          <Text style={estilos.gris}>Que sepas quién pagó, quién está atrasado y cuándo vence cada contrato.</Text>
          <View style={{ alignSelf: 'stretch', marginTop: espacios.m }}>
            <FilaDato etiqueta="Versión" valor={version} />
            <FilaDato etiqueta="Funciona sin internet" valor="Sí" />
            <FilaDato etiqueta="Licencia" valor="MIT" separador={false} />
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <TituloSeccion titulo="Términos y privacidad" icono="document-lock" />
      </Aparece>
      <Aparece indice={2}>
        <Hoja style={{ gap: espacios.m }}>
          <Chips<Doc>
            etiqueta="Documento"
            valor={doc}
            onCambiar={(d) => {
              setDoc(d);
              setAbierta(0);
            }}
            opciones={[
              { valor: 'terminos', texto: 'Términos de uso', icono: 'document-text-outline' },
              { valor: 'privacidad', texto: 'Privacidad', icono: 'lock-closed-outline' },
            ]}
          />
          <View>
            {lista.map(([t, r], i) => (
              <Acordeon key={doc + t} pregunta={t} respuesta={r} abierto={abierta === i} onAlternar={() => setAbierta((a) => (a === i ? null : i))} />
            ))}
          </View>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  marca: { alignItems: 'center', gap: 4 },
  logo: { width: 84, height: 84, borderRadius: 22 },
  app: { fontSize: 24, fontWeight: '900', color: colores.tinta, marginTop: espacios.s },
  gris: { fontSize: 13.5, color: colores.gris, textAlign: 'center', lineHeight: 19 },
});
