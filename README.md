<div align="center">

<img src="docs/assets/logo.svg" alt="AlquiLibre" width="96" height="96">

# AlquiLibre

**Administración de alquileres: inquilinos, cobro mensual, recibos en PDF y avisos de vencimiento.** Pensado para dueños de cuartos, departamentos y locales, offline.

  [Inicio rápido](#-inicio-rápido) · [Características](#-características) · [Arquitectura](#️-arquitectura) · [Pruebas](#-pruebas) · [Limitaciones](#-lo-que-todavía-no-existe) · [Contribuir](#-contribuir)

</div>

---

## 🎬 Vista rápida

Capturas reales de la **versión web** de la app (390 × 844), con base SQLite en el navegador y datos de ejemplo ficticios.

<table>
  <tr>
    <td align="center" valign="top" width="25%"><a href="docs/screenshots/acceso.png"><img src="docs/screenshots/acceso.png" width="100%" alt="Pantalla para crear la cuenta local" /></a><br /><sub>Cuenta local del dispositivo</sub></td>
    <td align="center" valign="top" width="25%"><a href="docs/screenshots/inicio.png"><img src="docs/screenshots/inicio.png" width="100%" alt="Inicio con lo cobrado en el mes, pendiente, morosos y próximos vencimientos" /></a><br /><sub>Inicio: cobrado y pendiente del mes</sub></td>
    <td align="center" valign="top" width="25%"><a href="docs/screenshots/propiedades.png"><img src="docs/screenshots/propiedades.png" width="100%" alt="Lista de tres propiedades con su alquiler y estado ocupada o libre" /></a><br /><sub>Propiedades ocupadas y libres</sub></td>
    <td align="center" valign="top" width="25%"><a href="docs/screenshots/inquilinos.png"><img src="docs/screenshots/inquilinos.png" width="100%" alt="Lista de inquilinos con propiedad y día de cobro" /></a><br /><sub>Inquilinos y día de cobro</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/registrar-pago.png"><img src="docs/screenshots/registrar-pago.png" width="100%" alt="Formulario de pago con inquilino, período, saldo, monto y fecha" /></a><br /><sub>Registrar un pago</sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/recibo.png"><img src="docs/screenshots/recibo.png" width="100%" alt="Recibo número 000001 con opciones de PDF y WhatsApp" /></a><br /><sub>Recibo numerado</sub></td>
    <td align="center" valign="top" width="33%"><a href="docs/screenshots/morosos.png"><img src="docs/screenshots/morosos.png" width="100%" alt="Lista de morosos con días de atraso, saldo y botón de WhatsApp" /></a><br /><sub>Morosos y cobro por WhatsApp</sub></td>
  </tr>
</table>

## ✨ Características

- Propiedades con monto mensual y garantía.
- Inquilinos con día de cobro y fecha de ingreso.
- Registro de pagos por período y control de morosos.
- Recibos numerados en PDF para compartir por WhatsApp.
- Recordatorios de cobro y de vencimiento de contrato.
- Resumen de ingresos por mes, con exportación de pagos a CSV.
- Mensaje de cobro editable y acceso con usuario y contraseña locales.

> Sin servidores, sin suscripciones y sin servicios de pago: todos los datos viven en el dispositivo (SQLite).

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y utilidades<br/>src/components y src/lib"]
    C --> D["Consultas y migraciones<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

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

- `propiedades` (id, nombre, direccion, monto_mensual)
- `inquilinos` (id, propiedad_id, nombre, telefono, dia_cobro, fecha_ingreso, garantia)
- `pagos` (id, inquilino_id, periodo, monto, fecha, recibo_nro)

El detalle de cada tabla y la política de migraciones están en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

### 📂 Estructura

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

## 🚀 Inicio rápido

**Requisitos:** Node.js 20+ y la app Expo Go (o un emulador).

```bash
git clone https://github.com/Luiss2080/AlquiLibre.git
cd AlquiLibre
npm install
npx expo start
```

Escaneá el QR con Expo Go para abrir la app en tu teléfono. La base local se crea sola en el primer arranque.

Las pantallas del MVP ya están programadas: propiedades, inquilinos, cobros, morosos, recibos, resumen mensual y ajustes. El flujo principal se probó en la versión web; el PDF, el envío por WhatsApp y las notificaciones hay que verificarlos en un teléfono.

> `npx expo start --web` usa por defecto datos de ejemplo en memoria (`src/dev/sqlite-web.tsx`); los datos reales se guardan en el teléfono.

## 🖼️ Diseño

Maquetas de referencia (no son capturas reales): [Login](docs/assets/mockups/login.png) · [Inicio](docs/assets/mockups/inicio.png). Prompts en [PROMPTS-IMAGENES.md](docs/PROMPTS-IMAGENES.md).

## 🗺️ Roadmap

1. Estructura base y navegación
2. Propiedades e inquilinos
3. Pagos y morosos
4. Recibos en PDF
5. Recordatorios y resumen mensual

> Detalle fase por fase: [docs/ROADMAP.md](docs/ROADMAP.md) · [docs/SPEC.md](docs/SPEC.md) · [docs/PLANNING.md](docs/PLANNING.md) · [docs/DATOS.md](docs/DATOS.md) · [docs/PANTALLAS.md](docs/PANTALLAS.md) · [docs/PRUEBAS.md](docs/PRUEBAS.md) · [docs/BACKLOG.md](docs/BACKLOG.md)

## 🧪 Pruebas

```bash
npm test
npm run lint
npx tsc --noEmit
```

## 🔒 Seguridad

- Todos los datos viven en el dispositivo (SQLite): no hay servidor ni cuentas en la nube.
- El usuario y la contraseña son locales. Protegen el acceso a la app, pero no reemplazan el bloqueo del teléfono.
- No hay copia de seguridad automática: si se pierde el teléfono, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Falta comprobar en un teléfono el PDF, el envío por WhatsApp y las notificaciones: el flujo principal se probó en la versión web.
- No hay copia de seguridad ni sincronización entre dispositivos.
- La versión web usa datos de ejemplo en memoria.

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Para reportar vulnerabilidades consultá la [política de seguridad](SECURITY.md); para dudas, [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Distribuido bajo licencia MIT. Consultá [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
