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
import { radios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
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
  const colores = useColores();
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
      <Text className="text-13 font-bold text-tinta ml-1">{etiqueta}</Text>
      <Pulsa
        onPress={abrir}
        accessibilityLabel={`${etiqueta}: ${fechaLarga(valor) || 'sin fecha'}. Abrir calendario`}
        style={[[estilos.caja, { backgroundColor: colores.fondo }], { borderColor: borde }]}
      >
        <View className="flex-row items-center gap-2.5">
          <View
            className="w-10 h-10 rounded-[20px] bg-azul-claro items-center justify-center"
            style={error ? { backgroundColor: colores.peligroSuave } : null}
          >
            <Ionicons name={icono} size={18} color={error ? colores.peligro : colores.secundario} />
          </View>
          <Text
            className={`flex-1 text-15 ${!elegida ? 'text-gris-claro' : 'text-tinta'}`}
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
            className="text-peligro text-12.5 font-semibold"
            accessibilityLiveRegion="polite"
          >
            {error}
          </Text>
        </View>
      ) : ayuda ? (
        <Text className="text-gris text-12 ml-3">{ayuda}</Text>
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
          <Text accessibilityRole="header" className="text-18 font-extrabold text-tinta">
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
            <Text
              key={i}
              className="w-[14.2857%] py-1.5 text-center text-12.5 font-extrabold text-gris"
            >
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
                className="w-[14.2857%] items-center py-[3px]"
              >
                <View
                  className={`h-10 w-10 items-center justify-center rounded-[20px] ${sel ? 'border-[1.5px] border-secundario bg-secundario' : esHoy ? 'border-[1.5px] border-primario' : ''}`}
                >
                  <Text
                    className={`text-15 font-bold ${sel ? 'text-white' : !d.delMes ? 'text-apagado' : 'text-tinta'}`}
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
            <Text className="text-15 font-extrabold text-enlace">Hoy</Text>
          </Pressable>
          {opcional ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => elegir('')}
              className="flex-1 flex-row items-center justify-center gap-1.5 py-3 rounded-pildora bg-fondo"
            >
              <Ionicons name="close-circle-outline" size={18} color={colores.gris} />
              <Text
                className="text-15 font-extrabold text-enlace"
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
    height: 54,
    justifyContent: 'center',
    paddingLeft: 6,
    paddingRight: 14,
  },
});
