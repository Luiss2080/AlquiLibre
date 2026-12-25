# Lanzamiento v1.0.0 — lista de verificación

Marcar cada punto en un teléfono Android real (8 o superior). Todo debe funcionar en **modo avión**.

## 1. Generar el APK

`npm run build:apk` usa `eas build --local`, que **no funciona en Windows** (necesita Linux, macOS o WSL con Android SDK). Opciones:

1. **En la nube (gratis, con cuenta de Expo):**
   ```
   npx eas-cli login
   npx eas-cli build --platform android --profile preview
   ```
   Descarga el `.apk` desde el enlace que muestra al terminar.
2. **Local con WSL (Ubuntu):** instalar Node, JDK 17 y Android SDK, y ejecutar `npm run build:apk`.

## 2. Pruebas en el teléfono (APK en un teléfono limpio, sin Expo Go)

> Todos estos pasos ya se recorrieron en el navegador (celular y tablet) y tienen pruebas automáticas; quedan sin marcar porque esta lista es para repetirlos con el APK en un teléfono real.

- [ ] Crear cuenta local, cerrar la app y abrirla: con «Recordarme» entra directo; sin él pide la contraseña.
- [ ] HU-01: sin propiedades se ve «Agregar propiedad»; un alquiler negativo no guarda y avisa.
- [ ] HU-02: asignar inquilino a propiedad libre → queda ocupada; asignar otro → pide dar de baja al actual.
- [ ] Dar de baja y asignar uno nuevo: el historial del anterior sigue visible.
- [ ] HU-03: inquilino con cobro día 5 sin pago pasado el día 5 → aparece en Morosos con días de atraso; pago parcial de 300 de 500 deja saldo 200.
- [ ] RN-02: intentar pagar un período ya completo → «Este período ya está completo».
- [ ] HU-04: «Guardar y emitir recibo» genera el PDF con número, fecha, inquilino, propiedad, período y monto; dos recibos seguidos tienen números consecutivos; reabrir un recibo antiguo muestra el mismo número.
- [ ] Compartir el PDF por WhatsApp.
- [ ] HU-05: aceptar el permiso, poner un contrato que vence en ~30 días y comprobar la notificación (o ajustar la fecha del teléfono); con el permiso denegado, Ajustes explica cómo activarlo y la app sigue funcionando.
- [ ] HU-06: con pagos de tres meses, Resumen mensual muestra cobrado, pendiente y morosos por mes; exportar CSV.
- [ ] Cerrar y reabrir la app: los datos persisten.
- [ ] Rendimiento: abre en menos de 2 segundos.

## 3. Publicar

- [x] Capturas reales en el README (tomadas en el navegador; `docs/assets/capturas/`).
- [ ] Unir las ramas de fase a `main` y crear la etiqueta `v1.0.0`.
- [ ] Release en GitHub con el APK adjunto.
- [ ] Pasar ideas pendientes a issues para la v1.1 (sincronización y Google Play; modo oscuro, selector de fecha y hash con sal ya están hechos) *(con tu cuenta de GitHub: decisión tuya)*.
