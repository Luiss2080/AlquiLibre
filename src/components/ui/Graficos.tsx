import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { colores, espacios } from '../../ui/tokens';
import { useReducirMovimiento } from './movimiento';

/** Progreso de 0 a 1 que crece al montar (o salta a 1 si se reduce el movimiento). */
function useCrecer(dep: unknown, duracion = 900) {
  const reducir = useReducirMovimiento();
  const [anim] = useState(() => new Animated.Value(0));
  const [p, setP] = useState(0);
  useEffect(() => {
    if (reducir) return;
    anim.setValue(0);
    const id = anim.addListener(({ value }) => setP(value));
    const a = Animated.timing(anim, {
      toValue: 1,
      duration: duracion,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    a.start();
    return () => {
      a.stop();
      anim.removeListener(id);
    };
  }, [dep, reducir, anim, duracion]);
  return reducir ? 1 : p;
}

export type SerieBarra = { etiqueta: string; valores: number[] };

type BarrasProps = {
  datos: SerieBarra[];
  /** Un color por valor de cada barra (barras apiladas de abajo hacia arriba). */
  colores: string[];
  leyenda?: string[];
  alto?: number;
  formato?: (n: number) => string;
};

/** Barras verticales apiladas que crecen al aparecer. */
export function GraficoBarras({
  datos,
  colores: paleta,
  leyenda,
  alto = 170,
  formato = (n) => String(Math.round(n)),
}: BarrasProps) {
  const p = useCrecer(JSON.stringify(datos));
  const maximo = Math.max(1, ...datos.map((d) => d.valores.reduce((a, b) => a + b, 0)));
  return (
    <View style={{ gap: espacios.m }}>
      <View className="flex-row items-end gap-2" style={{ height: alto }}>
        {datos.map((d) => {
          const total = d.valores.reduce((a, b) => a + b, 0);
          return (
            <View
              key={d.etiqueta}
              className="flex-1 items-center justify-end h-full"
              accessible
              accessibilityLabel={`${d.etiqueta}: ${d.valores.map(formato).join(' y ')}`}
            >
              <Text className="text-[10.5px] font-extrabold text-gris mb-1" numberOfLines={1}>
                {total > 0 ? formato(total) : ''}
              </Text>
              <View
                className="w-[72%] max-w-[46px] overflow-hidden flex-col"
                style={{ height: ((alto - 22) * total * p) / maximo }}
              >
                {d.valores
                  .map((v, i) =>
                    v > 0 ? (
                      <View
                        key={i}
                        style={{
                          flex: v,
                          backgroundColor: paleta[i % paleta.length],
                          borderTopLeftRadius:
                            i === d.valores.length - 1 ||
                            d.valores.slice(i + 1).every((x) => x === 0)
                              ? 8
                              : 0,
                          borderTopRightRadius:
                            i === d.valores.length - 1 ||
                            d.valores.slice(i + 1).every((x) => x === 0)
                              ? 8
                              : 0,
                        }}
                      />
                    ) : null,
                  )
                  .reverse()}
              </View>
            </View>
          );
        })}
      </View>
      <View className="flex-row gap-2">
        {datos.map((d) => (
          <Text
            key={d.etiqueta}
            className="flex-1 text-center text-[12px] font-bold text-gris"
            numberOfLines={1}
          >
            {d.etiqueta}
          </Text>
        ))}
      </View>
      {leyenda ? (
        <Leyenda items={leyenda.map((t, i) => ({ texto: t, color: paleta[i % paleta.length] }))} />
      ) : null}
    </View>
  );
}

export function Leyenda({ items }: { items: { texto: string; color: string }[] }) {
  return (
    <View className="flex-row flex-wrap gap-3 justify-center">
      {items.map((it) => (
        <View key={it.texto} className="flex-row items-center gap-1.5">
          <View className="w-2.5 h-2.5 rounded-[5px]" style={{ backgroundColor: it.color }} />
          <Text className="text-[12.5px] text-tinta font-semibold">{it.texto}</Text>
        </View>
      ))}
    </View>
  );
}

export type Porcion = { etiqueta: string; valor: number; color: string };

type DonaProps = {
  porciones: Porcion[];
  tamano?: number;
  grosor?: number;
  centro?: string;
  subcentro?: string;
};

/** Dona con porciones que se dibujan en sentido horario al aparecer. */
export function GraficoDona({
  porciones,
  tamano = 150,
  grosor = 20,
  centro,
  subcentro,
}: DonaProps) {
  const p = useCrecer(JSON.stringify(porciones), 1000);
  const r = (tamano - grosor) / 2;
  const circ = 2 * Math.PI * r;
  const total = porciones.reduce((a, b) => a + b.valor, 0);
  let acumulado = 0;
  return (
    <View
      className="items-center gap-3"
      accessible
      accessibilityLabel={porciones.map((x) => `${x.etiqueta}: ${x.valor}`).join(', ')}
    >
      <View style={{ width: tamano, height: tamano }}>
        {/* El giro de -90° va en la vista (no en el SVG): así empieza arriba también en la web. */}
        <View style={{ transform: [{ rotate: '-90deg' }] }}>
          <Svg width={tamano} height={tamano}>
            <G>
              <Circle
                cx={tamano / 2}
                cy={tamano / 2}
                r={r}
                stroke={colores.linea}
                strokeWidth={grosor}
                fill="none"
              />
              {total > 0
                ? porciones.map((x) => {
                    const largo = (x.valor / total) * circ * p;
                    const desfase = -acumulado * p;
                    acumulado += (x.valor / total) * circ;
                    return x.valor > 0 ? (
                      <Circle
                        key={x.etiqueta}
                        cx={tamano / 2}
                        cy={tamano / 2}
                        r={r}
                        stroke={x.color}
                        strokeWidth={grosor}
                        strokeDasharray={`${largo} ${circ}`}
                        strokeDashoffset={desfase}
                        fill="none"
                      />
                    ) : null;
                  })
                : null}
            </G>
          </Svg>
        </View>
        <View style={[StyleSheet.absoluteFill, estilos.centro]} pointerEvents="none">
          {centro ? <Text className="text-[24px] font-black text-tinta">{centro}</Text> : null}
          {subcentro ? <Text className="text-[12px] text-gris">{subcentro}</Text> : null}
        </View>
      </View>
      <Leyenda
        items={porciones.map((x) => ({ texto: `${x.etiqueta} (${x.valor})`, color: x.color }))}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: { alignItems: 'center', justifyContent: 'center' },
});
