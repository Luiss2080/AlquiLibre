# Changelog

Todos los cambios notables de este proyecto se documentan aquí. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado sigue [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

## [1.0.0] - 2026-12-13

Primera versión del MVP: propiedades, inquilinos, pagos y morosos, recibos en PDF, recordatorios y resumen mensual, todo sin conexión.

### Agregado
- Estructura inicial del repositorio: licencia MIT, guía de contribución, código de conducta, política de seguridad, soporte, plantillas de issues y pull requests, CI y Dependabot.
- Proyecto Expo (TypeScript) con Expo Router, SQLite local con migraciones, tema, utilidades de formato y CSV, y pruebas.
- Documentación: README, arquitectura y modelo de datos.
- Fase 1: NativeWind, navegación con pestañas, Inicio tipo panel e inicio de sesión con cuenta local.
- Fase 2: propiedades e inquilinos (listas, detalle, formularios, validaciones, baja de inquilino que conserva el historial) y migración 2 (`fin_contrato`, `fecha_baja`).
- Fase 5: avisos locales de cobro y de vencimiento (30 y 7 días), reprogramados al editar o dar de baja; Resumen mensual con exportación CSV; Ajustes con permisos, interruptor de avisos y plantilla de mensaje de cobro; migración 4 (`ajustes`).
- Fase 4: recibos numerados en PDF (expo-print y expo-sharing), reimpresión idéntica, aviso por WhatsApp, ícono y estados vacíos con imágenes.
- Fase 3: registro de pagos por período con pagos parciales, saldo y morosidad (RN-02, RN-03, RN-04), pantalla Morosos con cobro por WhatsApp, historial de pagos por propiedad, Inicio con datos reales y migración 3 (pagos sin borrado en cascada).
