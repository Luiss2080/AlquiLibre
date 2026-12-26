<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de AlquiLibre" />
  <h1>AlquiLibre</h1>
  <p><b>Administración de alquileres: inquilinos, cobro mensual, recibos en PDF y avisos de vencimiento.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="estado en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/NativeWind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind 4" />
  <img src="https://img.shields.io/badge/SQLite-local-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite local" />
  <img src="https://img.shields.io/github/actions/workflow/status/Luiss2080/AlquiLibre/ci.yml?branch=main&style=for-the-badge&label=CI" alt="Estado de CI" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/AlquiLibre?style=for-the-badge&color=0ea5e9" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**AlquiLibre** es una app móvil para dueños de cuartos, departamentos y locales. Funciona sin conexión, sin suscripciones y sin servicios de pago: todos los datos viven en el dispositivo.

## 🎬 Vista rápida

Capturas reales de la app en el navegador, a tamaño de celular, con datos de ejemplo ficticios.

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/assets/capturas/celular_login.png" width="240" alt="Inicio de sesión"><br><sub>Inicio de sesión</sub></td>
  <td align="center" valign="top"><img src="docs/assets/capturas/celular_inicio.png" width="240" alt="Inicio"><br><sub>Inicio</sub></td>
  <td align="center" valign="top"><img src="docs/assets/capturas/celular_inquilino.png" width="240" alt="Ficha del inquilino"><br><sub>Ficha del inquilino</sub></td>
 </tr>
 <tr>
  <td align="center" valign="top"><img src="docs/assets/capturas/celular_acta.png" width="240" alt="Acta con fotos"><br><sub>Acta con fotos</sub></td>
  <td align="center" valign="top"><img src="docs/assets/capturas/celular_inicio_oscuro.png" width="240" alt="Inicio, tema oscuro"><br><sub>Inicio, tema oscuro</sub></td>
  <td align="center" valign="top"><img src="docs/assets/capturas/celular_preferencias_oscuro.png" width="240" alt="Preferencias, tema oscuro"><br><sub>Preferencias, tema oscuro</sub></td>
 </tr>
</table>

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/assets/capturas/tablet_inicio.png" width="420" alt="Tablet: inicio"><br><sub>Tablet: inicio</sub></td>
  <td align="center" valign="top"><img src="docs/assets/capturas/tablet_inmuebles.png" width="420" alt="Tablet: inmuebles"><br><sub>Tablet: inmuebles</sub></td>
 </tr>
</table>

```text
Propiedad → inquilino y contrato → acta de entrega → cobro mensual → recibo PDF
   → morosos y avisos → baja con devolución de garantía
```

## ✨ Características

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

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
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

- `propiedades` (id, nombre, direccion, monto_mensual, tipo, monto_nuevo, monto_desde)
- `inquilinos` (id, propiedad_id, nombre, telefono, dia_cobro, fecha_ingreso, garantia, fin_contrato, fecha_baja, garantia_devuelta, garantia_nota)
- `pagos` (id, inquilino_id, periodo, monto, fecha, recibo_nro, nota, metodo, registrado_por)
- `actas` y `acta_fotos` (entrega y devolución por ambiente), `reclamos`, `favoritos`, `avisos_leidos`, `ajustes`

El detalle de cada tabla y la política de migraciones están en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

<details>
<summary>Estructura de carpetas</summary>

```text
AlquiLibre/
├── app/            # Pantallas y rutas (Expo Router)
├── src/
│   ├── db/         # Esquema, migraciones y consultas SQLite
│   ├── components/ # Componentes reutilizables
│   └── lib/        # Utilidades (formato, CSV)
├── docs/assets/    # Logo y recursos del README
└── .github/        # Plantillas, CI y Dependabot
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/AlquiLibre.git
   cd AlquiLibre
   npm install
   ```
2. Levanta la app y escanea el código QR con Expo Go. La base local se crea sola en el primer arranque.
   ```bash
   npx expo start
   ```
3. O mírala en el navegador.
   ```bash
   npx expo start --web --port 8085
   ```

Cuentas de prueba (solo en desarrollo): [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
npm run lint
```

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo (SQLite): no hay servidor ni cuentas en la nube.
- Las contraseñas locales se guardan con sal y hash. Protegen la entrada a la app, pero no reemplazan el bloqueo del teléfono.
- El respaldo se hace a mano: si se pierde el teléfono sin haber guardado uno, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).
- Se puede bloquear la app con PIN y huella o rostro.

## 🚧 Lo que todavía no existe

- Prueba en un teléfono del PDF, el envío por WhatsApp y las notificaciones: la app se verificó en el navegador.
- Copia automática y sincronización entre dispositivos: el respaldo es un archivo JSON que se guarda a mano.

📋 [Roadmap](docs/ROADMAP.md) · [Especificación](docs/SPEC.md) · [Planning](docs/PLANNING.md) · [Datos](docs/DATOS.md) · [Pantallas](docs/PANTALLAS.md) · [Pruebas](docs/PRUEBAS.md) · [Backlog](docs/BACKLOG.md) · [Maquetas](docs/PROMPTS-IMAGENES.md)

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un pull request. Para errores o ideas abre un [issue](../../issues/new); los problemas de seguridad se informan según la [política de seguridad](SECURITY.md). Ayuda en [SUPPORT.md](SUPPORT.md) y cambios en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · AlquiLibre</sub>
</div>
