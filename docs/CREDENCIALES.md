# Credenciales de prueba

Solo existen en modo desarrollo (`__DEV__`): se crean solas al abrir el login y la fila
«Acceso rápido de prueba» rellena usuario y contraseña con un toque (luego tocas **Iniciar sesión**).
En una compilación de producción no aparecen ni se siembran.

| Cuenta | Usuario | Contraseña | Rol | Código de recuperación | Qué muestra |
|---|---|---|---|---|---|
| Dueña | `duena` | `alquiler123` | Dueño/a (Rosa Méndez) | `ROSA-2026` | 7 propiedades (2 libres), 5 contratos vigentes y 1 anterior, 6 meses de pagos con 28 recibos, 3 morosos (uno con pago parcial y otro con contrato vencido) |
| Encargado | `cobrador` | `cobros123` | Encargado/a de cobros de la Dueña (Mario Quispe) | — (lo restablece la dueña en Ajustes › Equipo) | Los mismos datos de la Dueña, pero solo puede cobrar, emitir recibos y avisar; no crea ni borra propiedades, no cambia contratos ni ve el resumen de ingresos (en Inicio ve lo que falta cobrar y el avance en %, no el total cobrado; ver RN-10 en SPEC) |
| Nuevo | `nuevo` | `nuevo123` | Dueño/a (Daniel Rocha) | `NUEV-2026` | Base vacía: estados vacíos con ilustración en Inicio, Inmuebles, Inquilinos, Cobrar y Recibos |

El encargado de prueba se crea junto con la dueña: si la dueña lo quita del equipo, no vuelve a
aparecer (para tenerlo otra vez, borra los datos del sitio o la app).

## Cómo verla en el navegador

```bash
npx expo start --web --port 8085
```

Abre <http://localhost:8085>. Los datos viven en SQLite dentro del navegador (OPFS), uno por cuenta.
Para empezar de cero, borra los datos del sitio en las herramientas del navegador.

## Notas de seguridad

- Las contraseñas y los códigos se guardan como SHA-256 con sal (64 rondas), nunca en texto.
- «Recordarme» guarda solo el id de la cuenta (SecureStore en el teléfono, localStorage en la web).
- No hay servidor: si el dueño olvida la contraseña y el código, no hay forma de recuperarla.
