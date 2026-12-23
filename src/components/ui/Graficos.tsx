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
    if (reducir) {
      setP(1);
      return;
    }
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
  return p;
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
      <View style={[estilos.barras, { height: alto }]}>
        {datos.map((d) => {
          const total = d.valores.reduce((a, b) => a + b, 0);
          return (
            <View
              key={d.etiqueta}
              style={estilos.columna}
              accessible
              accessibilityLabel={`${d.etiqueta}: ${d.valores.map(formato).join(' y ')}`}
            >
              <Text style={estilos.valorBarra} numberOfLines={1}>
                {total > 0 ? formato(total) : ''}
              </Text>
              <View style={[estilos.pila, { height: ((alto - 22) * total * p) / maximo }]}>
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
      <View style={estilos.ejes}>
        {datos.map((d) => (
          <Text key={d.etiqueta} style={estilos.eje} numberOfLines={1}>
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
    <View style={estilos.leyenda}>
      {items.map((it) => (
        <View key={it.texto} style={estilos.itemLeyenda}>
          <View style={[estilos.punto, { backgroundColor: it.color }]} />
          <Text style={estilos.textoLeyenda}>{it.texto}</Text>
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
      style={estilos.dona}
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
          {centro ? <Text style={estilos.textoCentro}>{centro}</Text> : null}
          {subcentro ? <Text style={estilos.subCentro}>{subcentro}</Text> : null}
        </View>
      </View>
      <Leyenda
        items={porciones.map((x) => ({ texto: `${x.etiqueta} (${x.valor})`, color: x.color }))}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  barras: { flexDirection: 'row', alignItems: 'flex-end', gap: espacios.s },
  columna: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  pila: { width: '72%', maxWidth: 46, overflow: 'hidden', flexDirection: 'column' },
  valorBarra: { fontSize: 10.5, fontWeight: '800', color: colores.gris, marginBottom: 4 },
  ejes: { flexDirection: 'row', gap: espacios.s },
  eje: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '700', color: colores.gris },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.m, justifyContent: 'center' },
  itemLeyenda: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  punto: { width: 10, height: 10, borderRadius: 5 },
  textoLeyenda: { fontSize: 12.5, color: colores.tinta, fontWeight: '600' },
  dona: { alignItems: 'center', gap: espacios.m },
  centro: { alignItems: 'center', justifyContent: 'center' },
  textoCentro: { fontSize: 24, fontWeight: '900', color: colores.tinta },
  subCentro: { fontSize: 12, color: colores.gris },
});
