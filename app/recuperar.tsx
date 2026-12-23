import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import {
  Aparece,
  BotonDegradado,
  Campo,
  EncabezadoApp,
  Hoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from '../src/components/ui';
import { recuperarConCodigo } from '../src/db/cuentas';
import { normalizarCodigo } from '../src/lib/cuenta';
import { contadorIntentos, intentosRestantes, textoBloqueo } from '../src/lib/intentos';
import { espacios } from '../src/ui/tokens';
import { volver } from '../src/lib/navegacion';

type Form = { usuario: string; codigo: string; nueva: string; confirmar: string };

const intentos = contadorIntentos('recuperar');

export default function Recuperar() {
  const router = useRouter();
  const dialogos = useDialogos();
  const [f, setF] = useState<Form>({ usuario: '', codigo: '', nueva: '', confirmar: '' });
  const [errores, setErrores] = useState<Partial<Form>>({});
  const [guardando, setGuardando] = useState(false);
  const set = (k: keyof Form) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  async function guardar() {
    const e: Partial<Form> = {};
    if (!f.usuario.trim()) e.usuario = 'Completa este campo';
    if (normalizarCodigo(f.codigo).length !== 8)
      e.codigo = 'El código tiene 8 letras y números (XXXX-XXXX)';
    if (f.nueva.length < 6) e.nueva = f.nueva ? 'Mínimo 6 caracteres' : 'Completa este campo';
    else if (f.confirmar !== f.nueva) e.confirmar = 'Las contraseñas no coinciden';
    setErrores(e);
    if (Object.keys(e).length) return;
    const espera = await intentos.bloqueado();
    if (espera > 0) {
      await dialogos.avisar({ titulo: 'Espera un momento', mensaje: textoBloqueo(espera), tipo: 'aviso', icono: 'hourglass-outline' });
      return;
    }
    setGuardando(true);
    try {
      const r = await recuperarConCodigo(f.usuario, f.codigo, f.nueva);
      setGuardando(false);
      if (r === 'codigo-incorrecto') {
        const e2 = await intentos.fallo();
        const quedan = intentosRestantes(e2);
        setErrores({ codigo: e2.fallos === 0 ? 'El código no coincide. Se bloqueó por unos segundos.' : `El código no coincide. Te quedan ${quedan} ${quedan === 1 ? 'intento' : 'intentos'}.` });
        return;
      }
      if (r === 'ok') await intentos.exito();
      if (r === 'ok') {
        await dialogos.avisar({
          titulo: 'Contraseña cambiada',
          mensaje: 'Ya puedes iniciar sesión con tu contraseña nueva.',
          tipo: 'exito',
        });
        volver(router, '/login');
      } else if (r === 'sin-cuenta')
        setErrores({ usuario: 'No hay una cuenta con ese usuario en este teléfono' });
      else
        await dialogos.avisar({
          titulo: 'Pídeselo a tu dueño',
          mensaje:
            'Las cuentas de encargado no tienen código. El dueño puede ponerte una contraseña nueva desde Ajustes › Equipo.',
          icono: 'people-outline',
        });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Recuperar acceso"
          subtitulo="Con tu código de recuperación"
          onAtras={() => volver(router, '/login')}
        />
      }
      pie={
        <BotonDegradado
          texto="Cambiar contraseña"
          icono="key-outline"
          onPress={guardar}
          cargando={guardando}
        />
      }
    >
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <TituloSeccion
            titulo="Nueva contraseña"
            subtitulo="AlquiLibre no usa internet: no podemos enviarte un correo"
          />
          <Campo
            etiqueta="Usuario"
            icono="person-outline"
            placeholder="Tu usuario"
            value={f.usuario}
            onChangeText={set('usuario')}
            error={errores.usuario}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Campo
            etiqueta="Código de recuperación"
            icono="key-outline"
            placeholder="XXXX-XXXX"
            value={f.codigo}
            onChangeText={set('codigo')}
            error={errores.codigo}
            autoCapitalize="characters"
            autoCorrect={false}
            ayuda="Te lo mostramos al crear la cuenta"
          />
          <Campo
            etiqueta="Contraseña nueva"
            icono="lock-closed-outline"
            placeholder="Mínimo 6 caracteres"
            value={f.nueva}
            onChangeText={set('nueva')}
            error={errores.nueva}
            secreto
          />
          <Campo
            etiqueta="Repite la contraseña"
            icono="shield-checkmark-outline"
            placeholder="Igual a la anterior"
            value={f.confirmar}
            onChangeText={set('confirmar')}
            error={errores.confirmar}
            secreto
          />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} className="bg-[#EFF6FF]">
          <Text className="text-[13.5px] text-profundo leading-[19px]">
            ¿Eres encargado de cobros? Pide a tu dueño que te ponga una contraseña nueva desde
            Ajustes › Equipo.
          </Text>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
