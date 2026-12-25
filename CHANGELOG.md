# Changelog

Todos los cambios notables de este proyecto se documentan aquí. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado sigue [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

### Agregado
- Tema Claro, Oscuro o Sistema y tamaño de texto (Normal, Grande, Muy grande) en Preferencias; el login va siempre en claro.
- Bloqueo opcional de la app con PIN (4 a 6 dígitos) y huella o rostro, al abrir con «Recordarme» y al volver después de 1 minuto.
- Límite de intentos en el inicio de sesión, la recuperación y el PIN (5 intentos, luego espera creciente).
- Restaurar un respaldo eligiendo el archivo (pegar el texto sigue disponible).
- Dar de baja registrando qué pasó con la garantía (migración 7).
- Actas de entrega y devolución con fotos por ambiente, firma y comparación lado a lado; un acta firmada no se modifica (triggers en la base).
- Cambio de alquiler a mitad de contrato: con inquilino se programa para el próximo mes (migración 8).
- Estados de error con «Reintentar» en las listas; Historial y Recibos de a 40 con «Mostrar más».
- Pruebas de la capa de datos sobre SQLite real (`node:sqlite`) y de componentes con Testing Library.
- Bienvenida guiada de tres pasos con ilustraciones propias (se puede saltar).
- Notificaciones: bandeja con avisos de pagos atrasados, cobros próximos, contratos por vencer y reclamos; leído/no leído, deslizar para marcar y «marcar todo».
- Estadísticas con gráficos de barras y donas que crecen al entrar.
- Historial de pagos con filtros por rango y método, búsqueda, orden y agrupado por día.
- Favoritos (estrella en propiedades e inquilinos) con deshacer.
- Reclamos de inquilinos con prioridad, estados (abierto, en curso, resuelto) y seguimiento en línea de tiempo.
- Ayuda con preguntas frecuentes, Acerca de, Mi perfil (foto y color del avatar), Preferencias (reducir movimiento, ocultar montos) y Respaldo de datos.
- Componentes: hoja inferior con resorte, aviso breve con «Deshacer», selector de fecha con calendario, filas deslizables, esqueletos con brillo, contadores animados, acordeón y grillas.
- Diseño adaptable a tableta (contenido centrado, grillas de 2 y 3 columnas, formularios en 2 columnas).
- Migración 6 (`favoritos`, `avisos_leidos`, `reclamos`) y migración 2 de cuentas (`perfiles`), idempotentes y serializadas.

### Cambiado
- El encargado ve en Inicio lo que falta cobrar y el avance, no el total cobrado (RN-10).
- Login centrado en tablet; un pago no puede tener fecha futura; no se repiten nombres de propiedad; guardar se habilita solo con cambios.
- Quitar del equipo al encargado de prueba ya no lo vuelve a crear al reiniciar.
- Pantallas y componentes pasan de `StyleSheet` a clases de NativeWind con los colores, radios y sombras de la marca como tokens en `tailwind.config.js`.
- Textos de la documentación en «tú» y sin emojis.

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
