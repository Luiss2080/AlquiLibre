import type { ReactNode } from 'react';
import { View } from 'react-native';

export function Tarjeta({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <View className={`bg-white rounded-3xl p-4 shadow-sm elevation-2 ${className}`}>{children}</View>
  );
}
