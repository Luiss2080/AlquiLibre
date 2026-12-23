# Auditoría de AlquiLibre (tercera vuelta)

Fecha: 23/12/2026 · Rama `estilo-crucepass` · Revisión hecha leyendo el código de `app/` y `src/`,
recorriendo la app en el navegador (celular 412×915 y tablet 820×1180) y comparando con las
capturas de CrucePass (`CrucePass/docs/capturas/app`).

La app no tiene backend: todo vive en SQLite del teléfono (o del navegador). Por eso la sección de
seguridad revisa la base local, las contraseñas y los intentos, no rutas de servidor.

| # | Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|---|
| 1 | Permisos por rol | El encargado veía en Inicio el **monto cobrado del mes** y el total esperado, aunque el rol dice «no ve el resumen de ingresos». | alta | Para el encargado, la tarjeta principal muestra **lo que falta cobrar** (pendiente) y el avance en porcentaje; no muestra el total cobrado ni el esperado. Decisión documentada en CREDENCIALES y SPEC. |
| 2 | Respaldo | Restaurar obligaba a abrir el `.json`, copiar todo el texto y pegarlo: en un teléfono es casi imposible. | alta | Botón **«Elegir archivo de respaldo»** con `expo-document-picker`; pegar el texto queda como alternativa. |
| 3 | Seguridad local | El inicio de sesión y la recuperación con código no limitaban los intentos: con el teléfono en la mano se podía probar contraseñas sin freno. | media | Tras 5 intentos fallidos se bloquea 30 s (y se duplica en cada bloqueo, hasta 5 min). Lógica pura en `src/lib/intentos.ts` con pruebas. |
| 4 | Validaciones | Un pago se podía registrar con **fecha futura**. | media | `validarPago` rechaza fechas posteriores a hoy (con prueba). |
| 5 | Validaciones | Se podían crear dos propiedades con el **mismo nombre**, que luego se confunden en Cobrar y en los recibos. | baja | El formulario avisa si el nombre ya existe (sin distinguir mayúsculas ni tildes). |
| 6 | Flujos | Equipo: «Quitar del equipo» y «Poner contraseña nueva» no tenían manejo de errores y quitar no confirmaba con un mensaje. | media | `try/catch` con aviso de error y toast de confirmación en los dos. |
| 7 | Flujos | Dar de baja a un inquilino no confirmaba nada al terminar ni atrapaba errores. | media | Toast «… dado de baja; la propiedad quedó libre» y aviso si falla (en el detalle del inquilino y de la propiedad). |
| 8 | Responsive | En tablet el **login ocupa todo el ancho** (tarjeta de 790 px); registro y recuperar ya iban centrados. | media | Tarjeta del login centrada con ancho máximo de 520 px. |
| 9 | Pantalla | No había **tema oscuro**. | media | Tema Claro / Oscuro / Sistema en Preferencias, guardado, con paleta oscura en `tailwind.config.js` (variables CSS) y variantes `dark:`. |
| 10 | Accesibilidad | El **tamaño de texto** no se podía ajustar desde la app. | media | Preferencia Normal / Grande / Muy grande que escala todos los textos (variable `--escala-texto`). |
| 11 | Rendimiento | Historial y Recibos pintan **todos** los pagos de una vez (con años de uso son cientos de filas dentro de un ScrollView). | media | Se muestran de a 40 con «Mostrar más» al final; los totales siguen contando todo. |
| 12 | Pruebas | Solo había pruebas de lógica (`src/lib`); ninguna de pantallas o componentes. | media | Pruebas de componentes con `@testing-library/react-native` (Aviso, Chips, Campo) y de la lógica nueva (intentos, tema, nombre repetido, fecha futura). |
| 13 | Consistencia | Colores de fondo blancos y textos fijos en `StyleSheet` (pie de Pantalla, hojas, diálogos, barra) que no siguen el tema. | baja | Pasan a clases de tokens (`bg-superficie`, `text-tinta`…) o a la paleta del tema (`useColores`). |
| 14 | Docs | README y PANTALLAS no mencionan tema oscuro, tamaño de texto ni elegir archivo de respaldo. | baja | Actualizados al final de la vuelta. |

## Revisado y sin problemas

- **Flujos de punta a punta** (dueña, encargado y cuenta nueva): Cobrar, registrar pago con saldo
  parcial, recibo en PDF, reclamos con etapas, favoritos, notificaciones, morosos con WhatsApp,
  estadísticas, resumen mensual, perfil y cambio de contraseña. Todos tienen estado de carga
  (esqueleto o indicador), estado vacío con ilustración y mensaje de error.
- **Comparación con CrucePass**: la app ya tiene hojas con curva de acento, íconos con degradado,
  barra inferior flotante con botón central, contadores animados, chips de filtro, toasts, hojas
  deslizantes con buscador, encabezado con imagen y acceso rápido de prueba. Lo que faltaba de
  CrucePass era el ajuste de apariencia en Preferencias (tema y texto), cubierto en #9 y #10.
- **Validaciones**: montos en formato boliviano (`1.500,50`), fechas reales, día de cobro 1–31,
  fin de contrato posterior al ingreso, un solo inquilino vigente por propiedad (RN-01), no pagar
  más que el saldo ni un período completo (RN-02), números de recibo únicos (índice único).
- **Contraseñas**: SHA-256 con sal y 64 rondas; «Recordarme» guarda solo el id; el respaldo no
  incluye contraseñas. Las consultas usan parámetros (`?`), sin SQL armado con texto del usuario.
- **Permisos**: cada pantalla del dueño (Equipo, Respaldo, Datos del recibo, Estadísticas,
  formularios) revisa `usePermiso` y muestra «Solo el dueño» si el encargado entra por enlace.
- **Accesibilidad**: los `Pressable` llevan `accessibilityRole` y etiqueta; los botones redondos
  miden 44 px o más; los íconos decorativos quedan fuera del lector.
- **Textos**: en tú, sin emojis; íconos vectoriales (Ionicons y FontAwesome 6 para las redes).
