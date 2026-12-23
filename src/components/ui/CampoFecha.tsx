import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { aISO, cuadriculaMes, DIAS_SEMANA, fechaLarga, leerISO, moverMes, NOMBRES_MES } from '../../lib/calendario';
import { hoyISO } from '../../lib/format';
import { colores, espacios, radios } from '../../ui/tokens';
import { HojaDeslizante } from './HojaApp';
import { Pulsa } from './Pulsa';

type Props = {
  etiqueta: string;
  /** AAAA-MM-DD o cadena vacía. */
  valor: string;
  onCambiar: (iso: string) => void;
  error?: string | false;
  ayuda?: string;
  /** Muestra «Sin fecha» para poder dejarla vacía (por ejemplo, fin de contrato). */
  opcional?: boolean;
  icono?: keyof typeof Ionicons.glyphMap;
};

/** Campo de fecha que abre un calendario en una hoja inferior (en lugar de escribir AAAA-MM-DD). */
export function CampoFecha({ etiqueta, valor, onCambiar, error, ayuda, opcional, icono = 'calendar-outline' }: Props) {
  const [abierto, setAbierto] = useState(false);
  const elegida = leerISO(valor);
  const hoy = leerISO(hoyISO())!;
  const [vista, setVista] = useState({ anio: elegida?.anio ?? hoy.anio, mes: elegida?.mes ?? hoy.mes });

  function abrir() {
    const f = leerISO(valor) ?? hoy;
    setVista({ anio: f.anio, mes: f.mes });
    setAbierto(true);
  }
  function elegir(iso: string) {
    onCambiar(iso);
    setAbierto(false);
  }

  const borde = error ? colores.peligro : colores.linea;
  return (
    <View style={estilos.bloque}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <Pulsa onPress={abrir} accessibilityLabel={`${etiqueta}: ${fechaLarga(valor) || 'sin fecha'}. Abrir calendario`} style={[estilos.caja, { borderColor: borde }]}>
        <View style={estilos.fila}>
          <View style={[estilos.circulo, error ? { backgroundColor: '#FEE2E2' } : null]}>
            <Ionicons name={icono} size={18} color={error ? colores.peligro : colores.secundario} />
          </View>
          <Text style={[estilos.valor, !elegida && estilos.vacio]} numberOfLines={1}>
            {elegida ? fechaLarga(valor) : 'Elegir fecha'}
          </Text>
          <Ionicons name="chevron-down" size={18} color={colores.gris} />
        </View>
      </Pulsa>
      {error ? (
        <View style={estilos.filaError}>
          <Ionicons name="alert-circle" size={14} color={colores.peligro} />
          <Text style={estilos.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        </View>
      ) : ayuda ? (
        <Text style={estilos.ayuda}>{ayuda}</Text>
      ) : null}

      <HojaDeslizante visible={abierto} onCerrar={() => setAbierto(false)}>
        <View style={estilos.cabeza}>
          <Pressable accessibilityRole="button" accessibilityLabel="Mes anterior" hitSlop={10} onPress={() => setVista((v) => moverMes(v.anio, v.mes, -1))} style={estilos.flecha}>
            <Ionicons name="chevron-back" size={22} color={colores.secundario} />
          </Pressable>
          <Text accessibilityRole="header" style={estilos.mes}>
            {NOMBRES_MES[vista.mes].charAt(0).toUpperCase() + NOMBRES_MES[vista.mes].slice(1)} {vista.anio}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Mes siguiente" hitSlop={10} onPress={() => setVista((v) => moverMes(v.anio, v.mes, 1))} style={estilos.flecha}>
            <Ionicons name="chevron-forward" size={22} color={colores.secundario} />
          </Pressable>
        </View>
        <View style={estilos.semana}>
          {DIAS_SEMANA.map((d, i) => (
            <Text key={i} style={estilos.diaSemana}>
              {d}
            </Text>
          ))}
        </View>
        <View style={estilos.grilla}>
          {cuadriculaMes(vista.anio, vista.mes).map((d) => {
            const sel = d.iso === valor;
            const esHoy = d.iso === aISO(hoy.anio, hoy.mes, hoy.dia);
            return (
              <Pressable
                key={d.iso}
                accessibilityRole="button"
                accessibilityLabel={fechaLarga(d.iso)}
                accessibilityState={{ selected: sel }}
                onPress={() => elegir(d.iso)}
                style={estilos.celda}
              >
                <View style={[estilos.dia, esHoy && estilos.hoy, sel && estilos.sel]}>
                  <Text style={[estilos.textoDia, !d.delMes && estilos.fuera, sel && estilos.textoSel]}>{d.dia}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={estilos.botones}>
          <Pressable accessibilityRole="button" onPress={() => elegir(hoyISO())} style={estilos.boton}>
            <Ionicons name="today-outline" size={18} color={colores.secundario} />
            <Text style={estilos.textoBoton}>Hoy</Text>
          </Pressable>
          {opcional ? (
            <Pressable accessibilityRole="button" onPress={() => elegir('')} style={estilos.boton}>
              <Ionicons name="close-circle-outline" size={18} color={colores.gris} />
              <Text style={[estilos.textoBoton, { color: colores.gris }]}>Sin fecha</Text>
            </Pressable>
          ) : null}
        </View>
      </HojaDeslizante>
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { gap: 6 },
  etiqueta: { fontSize: 13, fontWeight: '700', color: colores.tinta, marginLeft: 4 },
  caja: { borderWidth: 1.5, borderRadius: radios.pildora, backgroundColor: colores.fondo, height: 54, justifyContent: 'center', paddingLeft: 6, paddingRight: 14 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  circulo: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.azulClaro, alignItems: 'center', justifyContent: 'center' },
  valor: { flex: 1, fontSize: 15, color: colores.tinta },
  vacio: { color: '#94A3B8' },
  filaError: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 12 },
  error: { color: colores.peligro, fontSize: 12.5, fontWeight: '600' },
  ayuda: { color: colores.gris, fontSize: 12, marginLeft: 12 },
  cabeza: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: espacios.m },
  flecha: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.celesteClaro, alignItems: 'center', justifyContent: 'center' },
  mes: { fontSize: 18, fontWeight: '800', color: colores.tinta },
  semana: { flexDirection: 'row' },
  diaSemana: { width: `${100 / 7}%`, textAlign: 'center', fontSize: 12.5, fontWeight: '800', color: colores.gris, paddingVertical: 6 },
  grilla: { flexDirection: 'row', flexWrap: 'wrap' },
  celda: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3 },
  dia: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  hoy: { borderWidth: 1.5, borderColor: colores.primario },
  sel: { backgroundColor: colores.secundario, borderColor: colores.secundario },
  textoDia: { fontSize: 15, fontWeight: '700', color: colores.tinta },
  fuera: { color: '#CBD5E1' },
  textoSel: { color: colores.blanco },
  botones: { flexDirection: 'row', gap: espacios.m, marginTop: espacios.m },
  boton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: radios.pildora, backgroundColor: colores.fondo },
  textoBoton: { fontSize: 15, fontWeight: '800', color: colores.secundario },
});
