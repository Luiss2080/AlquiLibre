import { Ionicons } from '@expo/vector-icons';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

import { DialogoApp } from './DialogoApp';
import { HojaApp, type OpcionHojaDatos } from './HojaApp';
import type { VarianteIcono } from './IconoMarca';
import { Toast, type DatosToast } from './Toast';

type Icono = keyof typeof Ionicons.glyphMap;
type Tipo = 'info' | 'exito' | 'error' | 'aviso';

const ICONOS: Record<Tipo, Icono> = {
  info: 'information-circle-outline',
  exito: 'checkmark-circle-outline',
  error: 'alert-circle-outline',
  aviso: 'warning-outline',
};
const VARIANTES: Record<Tipo, VarianteIcono> = { info: 'marca', exito: 'acento', error: 'peligro', aviso: 'aviso' };

type Aviso = { titulo: string; mensaje?: string; tipo?: Tipo; icono?: Icono; textoAceptar?: string };
type Confirmacion = Aviso & { textoCancelar?: string; peligro?: boolean };

type Api = {
  /** Muestra un diálogo con un botón; la promesa se cumple al cerrarlo. */
  avisar: (a: Aviso) => Promise<void>;
  /** Pregunta y devuelve true si el usuario acepta. */
  confirmar: (c: Confirmacion) => Promise<boolean>;
  /** Abre una hoja inferior con opciones. */
  opciones: (titulo: string, opciones: OpcionHojaDatos[]) => void;
  /** Aviso breve abajo que se va solo; puede llevar «Deshacer». */
  toast: (t: DatosToast) => void;
};

const Contexto = createContext<Api | null>(null);

type Estado = (Confirmacion & { conCancelar: boolean }) | null;

/** Proveedor de los diálogos y hojas de la app; va una vez en el layout raíz. */
export function DialogosProvider({ children }: { children: ReactNode }) {
  const [dialogo, setDialogo] = useState<Estado>(null);
  const [hoja, setHoja] = useState<{ titulo: string; opciones: OpcionHojaDatos[] } | null>(null);
  const [toastActual, setToast] = useState<(DatosToast & { id: number }) | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const cerrarToast = useCallback(() => setToast(null), []);

  const abrir = useCallback((d: Confirmacion, conCancelar: boolean) => {
    resolver.current?.(false);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setDialogo({ ...d, conCancelar });
    });
  }, []);

  const cerrar = (valor: boolean) => {
    const r = resolver.current;
    resolver.current = null;
    setDialogo(null);
    r?.(valor);
  };

  const api = useMemo<Api>(
    () => ({
      avisar: (a) => abrir(a, false).then(() => undefined),
      confirmar: (c) => abrir(c, true),
      opciones: (titulo, opciones) => setHoja({ titulo, opciones }),
      toast: (d) => setToast({ ...d, id: Date.now() }),
    }),
    [abrir],
  );

  const tipo = dialogo?.tipo ?? 'info';
  return (
    <Contexto.Provider value={api}>
      {children}
      <DialogoApp
        visible={!!dialogo}
        titulo={dialogo?.titulo ?? ''}
        mensaje={dialogo?.mensaje}
        icono={dialogo?.icono ?? ICONOS[tipo]}
        variante={VARIANTES[tipo]}
        peligro={dialogo?.peligro}
        textoAceptar={dialogo?.textoAceptar ?? 'Aceptar'}
        onAceptar={() => cerrar(true)}
        textoCancelar={dialogo?.conCancelar ? dialogo.textoCancelar ?? 'Cancelar' : undefined}
        onCancelar={dialogo?.conCancelar ? () => cerrar(false) : undefined}
      />
      <Toast datos={toastActual} onCerrar={cerrarToast} />
      <HojaApp visible={!!hoja} titulo={hoja?.titulo ?? ''} opciones={hoja?.opciones ?? []} onCerrar={() => setHoja(null)} />
    </Contexto.Provider>
  );
}

/** Acceso a avisar, confirmar y opciones desde cualquier pantalla. */
export function useDialogos(): Api {
  const api = useContext(Contexto);
  if (!api) throw new Error('useDialogos necesita DialogosProvider en el layout raíz');
  return api;
}
