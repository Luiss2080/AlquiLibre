<div align="center">

<img src="docs/assets/logo.svg" alt="AlquiLibre" width="96" height="96">

# AlquiLibre

**Administración de alquileres: inquilinos, cobro mensual, recibos en PDF y avisos de vencimiento.** Pensado para dueños de cuartos, departamentos y locales, offline.

[Características](#características) · [Stack](#stack) · [Estructura](#estructura) · [Configuración](#configuración) · [Pruebas](#pruebas) · [Contribuir](#contribuir) · [Licencia](#licencia)

</div>

---

## Características

- Propiedades con monto mensual y garantía.
- Inquilinos con día de cobro y fecha de ingreso.
- Registro de pagos por período y control de morosos.
- Recibos numerados en PDF para compartir por WhatsApp.
- Recordatorios de cobro y de vencimiento de contrato.
- Resumen de ingresos por mes.
- Cuentas locales con usuario y contraseña (dueño y encargado de cobros), sin servidor; límite de intentos.
- Baja de contrato registrando qué pasó con la garantía (devuelta, en parte o retenida con motivo).
- Actas de entrega y devolución con fotos por ambiente; firmadas no se modifican; comparación lado a lado.
- Cambio de alquiler a mitad de contrato programado para el próximo mes.
- Tema claro, oscuro o del sistema y tamaño de texto ajustable.
- Bloqueo opcional con PIN y huella o rostro.
- Respaldo en JSON: restaurar eligiendo el archivo o pegando el texto.

> Sin servidores, sin suscripciones y sin servicios de pago: todos los datos viven en el dispositivo (SQLite).

## Diseño

Capturas reales de la app (navegador, celular 412×915 y tablet 820×1180):

| Login | Inicio | Inicio en oscuro | Acta con fotos |
|---|---|---|---|
| <img src="docs/assets/capturas/celular_login.png" width="180"> | <img src="docs/assets/capturas/celular_inicio.png" width="180"> | <img src="docs/assets/capturas/celular_inicio_oscuro.png" width="180"> | <img src="docs/assets/capturas/celular_acta.png" width="180"> |

| Inquilino | Preferencias en oscuro | Tablet: inicio | Tablet: inmuebles |
|---|---|---|---|
| <img src="docs/assets/capturas/celular_inquilino.png" width="180"> | <img src="docs/assets/capturas/celular_preferencias_oscuro.png" width="180"> | <img src="docs/assets/capturas/tablet_inicio.png" width="200"> | <img src="docs/assets/capturas/tablet_inmuebles.png" width="200"> |

Maquetas de referencia: [Login](docs/assets/mockups/login.png) · [Inicio](docs/assets/mockups/inicio.png). Prompts en [PROMPTS-IMAGENES.md](docs/PROMPTS-IMAGENES.md).

Para probar en el navegador (react-native-web, la app es la misma de Android/iOS): `npx expo start --web --port 8085`. Cuentas de prueba en [CREDENCIALES.md](docs/CREDENCIALES.md).

## Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Datos | SQLite local (expo-sqlite) |
| Navegación | Expo Router |
| Recordatorios | Notificaciones locales (expo-notifications) |
| PDF | Generación de PDF (expo-print) |
| Compartir | Hoja de compartir del sistema (expo-sharing), WhatsApp incluido |
| Distribución | APK / EAS Build local |

### Modelo de datos

- `propiedades` (id, nombre, direccion, monto_mensual, tipo, monto_nuevo, monto_desde)
- `inquilinos` (id, propiedad_id, nombre, telefono, dia_cobro, fecha_ingreso, garantia, fin_contrato, fecha_baja, garantia_devuelta, garantia_nota)
- `pagos` (id, inquilino_id, periodo, monto, fecha, recibo_nro, nota, metodo, registrado_por)
- `actas` y `acta_fotos` (entrega y devolución por ambiente), `reclamos`, `favoritos`, `avisos_leidos`, `ajustes`

El detalle de cada tabla y la política de migraciones están en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Roadmap

1. Estructura base y navegación
2. Propiedades e inquilinos
3. Pagos y morosos
4. Recibos en PDF
5. Recordatorios y resumen mensual

> Detalle fase por fase: [docs/ROADMAP.md](docs/ROADMAP.md) · [docs/SPEC.md](docs/SPEC.md) · [docs/PLANNING.md](docs/PLANNING.md) · [docs/DATOS.md](docs/DATOS.md) · [docs/PANTALLAS.md](docs/PANTALLAS.md) · [docs/PRUEBAS.md](docs/PRUEBAS.md) · [docs/BACKLOG.md](docs/BACKLOG.md)

## Estructura

```
AlquiLibre/
├── app/            # Pantallas y rutas (Expo Router)
├── src/
│   ├── db/         # Esquema, migraciones y consultas SQLite
│   ├── components/ # Componentes reutilizables
│   └── lib/        # Utilidades (formato, CSV)
├── docs/assets/    # Logo y recursos del README
└── .github/        # Plantillas, CI y Dependabot
```

## Configuración

**Requisitos:** Node.js 20+ y la app Expo Go (o un emulador).

```bash
git clone https://github.com/Luiss2080/AlquiLibre.git
cd AlquiLibre
npm install
npx expo start
```

Escanea el QR con Expo Go para abrir la app en tu teléfono. La base local se crea sola en el primer arranque.

El repositorio está en fase inicial: la estructura, la base de datos y la documentación están listas y la app se construye siguiendo el roadmap.

## Pruebas

```bash
npm test
npm run lint
npx tsc --noEmit
```

## Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Para reportar vulnerabilidades consultá la [política de seguridad](SECURITY.md); para dudas, [SUPPORT.md](SUPPORT.md).

## Licencia

Distribuido bajo licencia MIT. Consultá [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
