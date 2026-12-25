import { colorScheme, vars } from 'nativewind';
import { useEffect, type ReactNode } from 'react';
import { Platform, View } from 'react-native';

import { usePreferencias } from '../lib/preferencias';

const ESQUEMA = { sistema: 'system', claro: 'light', oscuro: 'dark' } as const;

/**
 * Aplica las preferencias de apariencia a toda la app: tema (clase `dark` de NativeWind)
 * y tamaño de texto (variable `--escala-texto` que usan las clases `text-13`, `leading-18`…).
 */
export function AplicarTema({ children }: { children: ReactNode }) {
  const { tema, escalaTexto } = usePreferencias();

  useEffect(() => {
    try {
      colorScheme.set(ESQUEMA[tema]);
    } catch (e) {
      console.warn('No se pudo cambiar el tema', e);
    }
  }, [tema]);

  useEffect(() => {
    // En la web la variable va en <html>: así también la heredan los diálogos y hojas (portales).
    if (Platform.OS === 'web') document.documentElement.style.setProperty('--escala-texto', String(escalaTexto));
  }, [escalaTexto]);

  if (Platform.OS === 'web') return <>{children}</>;
  return (
    <View className="flex-1" style={vars({ '--escala-texto': escalaTexto })}>
      {children}
    </View>
  );
}
