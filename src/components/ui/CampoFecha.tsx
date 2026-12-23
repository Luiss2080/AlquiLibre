import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  aISO,
  cuadriculaMes,
  DIAS_SEMANA,
  fechaLarga,
  leerISO,
  moverMes,
  NOMBRES_MES,
} from '../../lib/calendario';
import { hoyISO } from '../../lib/format';
import { colores, radios } from '../../ui/tokens';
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
export function CampoFecha({
  etiqueta,
  valor,
  onCambiar,
  error,
  ayuda,
  opcional,
  icono = 'calendar-outline',
}: Props) {
  const [abierto, setAbierto] = useState(false);
  const elegida = leerISO(valor);
  const hoy = leerISO(hoyISO())!;
  const [vista, setVista] = useState({
    anio: elegida?.anio ?? hoy.anio,
    mes: elegida?.mes ?? hoy.mes,
  });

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
    <View className="gap-1.5">
      <Text className="text-[13px] font-bold text-tinta ml-1">{etiqueta}</Text>
      <Pulsa
        onPress={abrir}
        accessibilityLabel={`${etiqueta}: ${fechaLarga(valor) || 'sin fecha'}. Abrir calendario`}
        style={[estilos.caja, { borderColor: borde }]}
      >
        <View className="flex-row items-center gap-2.5">
          <View
            className="w-10 h-10 rounded-[20px] bg-azul-claro items-center justify-center"
            style={error ? { backgroundColor: '#FEE2E2' } : null}
          >
            <Ionicons name={icono} size={18} color={error ? colores.peligro : colores.secundario} />
          </View>
          <Text
            className={`flex-1 text-[15px] ${!elegida ? 'text-gris-claro' : 'text-tinta'}`}
            numberOfLines={1}
          >
            {elegida ? fechaLarga(valor) : 'Elegir fecha'}
          </Text>
          <Ionicons name="chevron-down" size={18} color={colores.gris} />
        </View>
      </Pulsa>
      {error ? (
        <View className="flex-row items-center gap-1 ml-3">
          <Ionicons name="alert-circle" size={14} color={colores.peligro} />
          <Text
            className="text-peligro text-[12.5px] font-semibold"
            accessibilityLiveRegion="polite"
          >
            {error}
          </Text>
        </View>
      ) : ayuda ? (
        <Text className="text-gris text-[12px] ml-3">{ayuda}</Text>
      ) : null}

      <HojaDeslizante visible={abierto} onCerrar={() => setAbierto(false)}>
        <View className="flex-row items-center justify-between my-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mes anterior"
            hitSlop={10}
            onPress={() => setVista((v) => moverMes(v.anio, v.mes, -1))}
            className="w-10 h-10 rounded-[20px] bg-celeste-claro items-center justify-center"
          >
            <Ionicons name="chevron-back" size={22} color={colores.secundario} />
          </Pressable>
          <Text accessibilityRole="header" className="text-[18px] font-extrabold text-tinta">
            {NOMBRES_MES[vista.mes].charAt(0).toUpperCase() + NOMBRES_MES[vista.mes].slice(1)}{' '}
            {vista.anio}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mes siguiente"
            hitSlop={10}
            onPress={() => setVista((v) => moverMes(v.anio, v.mes, 1))}
            className="w-10 h-10 rounded-[20px] bg-celeste-claro items-center justify-center"
          >
            <Ionicons name="chevron-forward" size={22} color={colores.secundario} />
          </Pressable>
        </View>
        <View className="flex-row">
          {DIAS_SEMANA.map((d, i) => (
            <Text key={i} style={estilos.diaSemana}>
              {d}
            </Text>
          ))}
        </View>
        <View className="flex-row flex-wrap">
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
                  <Text
                    style={[estilos.textoDia, !d.delMes && estilos.fuera, sel && estilos.textoSel]}
                  >
                    {d.dia}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        <View className="flex-row gap-3 mt-3">
          <Pressable
            accessibilityRole="button"
            onPress={() => elegir(hoyISO())}
            className="flex-1 flex-row items-center justify-center gap-1.5 py-3 rounded-pildora bg-fondo"
          >
            <Ionicons name="today-outline" size={18} color={colores.secundario} />
            <Text className="text-[15px] font-extrabold text-secundario">Hoy</Text>
          </Pressable>
          {opcional ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => elegir('')}
              className="flex-1 flex-row items-center justify-center gap-1.5 py-3 rounded-pildora bg-fondo"
            >
              <Ionicons name="close-circle-outline" size={18} color={colores.gris} />
              <Text
                className="text-[15px] font-extrabold text-secundario"
                style={{ color: colores.gris }}
              >
                Sin fecha
              </Text>
            </Pressable>
          ) : null}
        </View>
      </HojaDeslizante>
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    borderWidth: 1.5,
    borderRadius: radios.pildora,
    backgroundColor: colores.fondo,
    height: 54,
    justifyContent: 'center',
    paddingLeft: 6,
    paddingRight: 14,
  },
  diaSemana: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontSize: 12.5,
    fontWeight: '800',
    color: colores.gris,
    paddingVertical: 6,
  },
  celda: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3 },
  dia: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  hoy: { borderWidth: 1.5, borderColor: colores.primario },
  sel: { backgroundColor: colores.secundario, borderColor: colores.secundario },
  textoDia: { fontSize: 15, fontWeight: '700', color: colores.tinta },
  fuera: { color: '#CBD5E1' },
  textoSel: { color: colores.blanco },
});
