import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { useColores } from '../../ui/tema';

export type TonoChip = 'aviso' | 'peligro' | 'exito' | 'info' | 'neutro';

const TONOS: Record<TonoChip, { fondo: string; borde: string; texto: string }> = {
  aviso: { fondo: '#FEF3C7', borde: '#FDE68A', texto: '#92400E' },
  peligro: { fondo: '#FEE2E2', borde: '#FECACA', texto: '#B91C1C' },
  exito: { fondo: '#D1FAE5', borde: '#A7F3D0', texto: '#047857' },
  info: { fondo: '#DBEAFE', borde: '#BFDBFE', texto: '#1E40AF' },
  neutro: { fondo: '#F1F5F9', borde: '#E2E8F0', texto: '#334155' },
};

/** Mismos tonos para el tema oscuro: fondo profundo y texto claro, con contraste AA. */
const TONOS_OSCUROS: typeof TONOS = {
  aviso: { fondo: '#451A03', borde: '#78350F', texto: '#FCD34D' },
  peligro: { fondo: '#450A0A', borde: '#7F1D1D', texto: '#FCA5A5' },
  exito: { fondo: '#064E3B', borde: '#065F46', texto: '#6EE7B7' },
  info: { fondo: '#172554', borde: '#1E3A8A', texto: '#93C5FD' },
  neutro: { fondo: '#1E293B', borde: '#334155', texto: '#CBD5E1' },
};

type Props = { texto: string; tono: TonoChip; icono?: keyof typeof Ionicons.glyphMap };

/** Etiqueta de estado en píldora (no depende solo del color: siempre lleva texto). */
export function Chip({ texto, tono, icono }: Props) {
  const t = (useColores().oscuro ? TONOS_OSCUROS : TONOS)[tono];
  return (
    <View className="flex-row items-center gap-1 self-start rounded-pildora border px-2.5 py-1" style={{ backgroundColor: t.fondo, borderColor: t.borde }}>
      {icono ? <Ionicons name={icono} size={13} color={t.texto} /> : null}
      <Text className="text-xs font-bold" style={{ color: t.texto }} numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}
