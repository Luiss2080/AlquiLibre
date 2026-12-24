import type { ReactNode } from 'react';
import { View } from 'react-native';

/** Tarjeta blanca; con `decorada` lleva las curvas azul y verde de la marca en las esquinas. */
export function Tarjeta({ children, className = '', decorada = false }: { children: ReactNode; className?: string; decorada?: boolean }) {
  return (
    <View className={`bg-white rounded-3xl shadow-md ${/(^|\s)p-/.test(className) ? '' : 'p-3.5'} ${className}`} style={{ overflow: 'hidden' }}>
      {decorada ? (
        <>
          <View pointerEvents="none" style={{ position: 'absolute', top: -60, right: -50, width: 150, height: 150, borderRadius: 75, backgroundColor: '#dbeafe', opacity: 0.8 }} />
          <View pointerEvents="none" style={{ position: 'absolute', bottom: -42, right: -30, width: 130, height: 90, borderRadius: 60, backgroundColor: '#10b981', opacity: 0.18 }} />
          <View pointerEvents="none" style={{ position: 'absolute', bottom: -52, left: -40, width: 150, height: 90, borderRadius: 60, backgroundColor: '#0ea5e9', opacity: 0.12 }} />
        </>
      ) : null}
      {children}
    </View>
  );
}
