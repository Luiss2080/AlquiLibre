import type { ReactNode } from 'react';
import { View } from 'react-native';

export function Tarjeta({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <View className={`bg-white rounded-3xl p-3.5 shadow-md ${className}`}>{children}</View>
  );
}
