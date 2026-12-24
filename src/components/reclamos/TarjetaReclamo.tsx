import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import type { ReclamoDeLista } from '../../db/reclamos';
import { categoriaDe, ESTADOS_RECLAMO, PRIORIDADES, siguienteEstado } from '../../lib/reclamos';
import { fechaCorta } from '../../ui/formato';
import { espacios } from '../../ui/tokens';
import { useColores } from '../../ui/tema';
import { Aparece, Chip, FilaDeslizable, Pulsa } from '../ui';

type Props = {
  r: ReclamoDeLista;
  indice: number;
  borra: boolean;
  onAvanzar: () => void;
  onBorrar: () => void;
  onOpciones: () => void;
};

/** Tarjeta de un reclamo en la lista: deslizable para avanzar o borrar, con menú de opciones. */
export function TarjetaReclamo({ r, indice, borra, onAvanzar, onBorrar, onOpciones }: Props) {
  const colores = useColores();
  const router = useRouter();
  const cat = categoriaDe(r.categoria);
  const est = ESTADOS_RECLAMO[r.estado];
  const sig = siguienteEstado(r.estado);
  return (
    <Aparece indice={indice}>
      <View className="rounded-boton bg-superficie shadow-fila">
        <FilaDeslizable
          acciones={[
            {
              texto: r.estado === 'resuelto' ? 'Reabrir' : ESTADOS_RECLAMO[sig].texto,
              icono: ESTADOS_RECLAMO[sig].icono,
              color: colores.acento,
              alPresionar: onAvanzar,
            },
            ...(borra
              ? [
                  {
                    texto: 'Borrar',
                    icono: 'trash-outline' as const,
                    color: colores.peligro,
                    alPresionar: onBorrar,
                  },
                ]
              : []),
          ]}
        >
          <View className="flex-row bg-superficie">
            <View className="flex-1">
              <Pulsa
                onPress={() => router.push({ pathname: '/reclamo/[id]', params: { id: r.id } })}
                onLongPress={onOpciones}
                accessibilityLabel={`${r.asunto}. ${est.texto}. Prioridad ${PRIORIDADES[r.prioridad].texto}`}
                style={{ padding: espacios.l, backgroundColor: colores.superficie }}
              >
                <View className="flex-row items-start gap-3">
                  <View className="h-11 w-11 items-center justify-center rounded-icono bg-azul-claro">
                    <Ionicons name={cat.icono} size={22} color={colores.secundario} />
                  </View>
                  <View className="flex-1 gap-1">
                    <Text className="text-15.5 font-extrabold text-tinta" numberOfLines={2}>
                      {r.asunto}
                    </Text>
                    <Text className="text-13 text-gris" numberOfLines={1}>
                      {[r.propiedad, r.inquilino].filter(Boolean).join(' · ') || cat.texto} ·{' '}
                      {fechaCorta(r.creado.slice(0, 10))}
                    </Text>
                    <View className="mt-0.5 flex-row flex-wrap gap-1.5">
                      <Chip texto={est.texto} tono={est.tono} icono={est.icono} />
                      <Chip
                        texto={`Prioridad ${PRIORIDADES[r.prioridad].texto.toLowerCase()}`}
                        tono={PRIORIDADES[r.prioridad].tono}
                      />
                    </View>
                  </View>
                </View>
              </Pulsa>
            </View>
            {/* Fuera del botón de la tarjeta: en la web un botón no puede ir dentro de otro. */}
            <Pressable
              onPress={onOpciones}
              accessibilityRole="button"
              accessibilityLabel={`Opciones de ${r.asunto}`}
              hitSlop={8}
              className="px-3 pt-4"
            >
              <Ionicons name="ellipsis-vertical" size={20} color={colores.gris} />
            </Pressable>
          </View>
        </FilaDeslizable>
      </View>
    </Aparece>
  );
}
