import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';

export function Pantalla({ children }: { children: ReactNode }) {
  return (
    <ScrollView className="flex-1 bg-surface" contentContainerClassName="p-4 gap-3 pb-28">
      {children}
    </ScrollView>
  );
}
