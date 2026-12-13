# Backlog de issues — AlquiLibre

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 9 | 15 | 55.5 |
| Fase 3 — Diferenciador | 5 | 10 | 30 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **40 tareas**, ~181.5 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Inmuebles e inquilinos: datos (inmuebles(nombre, direccion), inquilinos(nombre, telefono)) con migración y consultas | HU-01 | datos | Alta | 3.5 |
| `F2-T2` | Inmuebles e inquilinos: reglas en src/lib/ con pruebas, incluido el caso «Un inmueble no tiene dos contratos vigentes» | HU-01 | lógica | Alta | 4.5 |
| `F2-T3` | Inmuebles e inquilinos: pantalla (Fichas y ocupación) | HU-01 | ui | Alta | 6.5 |
| `F2-T4` | Inmuebles e inquilinos: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2 |
| `F2-T5` | Inmuebles e inquilinos: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2 |
| `F2-T6` | Contrato y garantía: datos (contratos(inmueble_id, inquilino_id, desde, hasta, monto, garantia)) con migración y consultas | HU-02 | datos | Alta | 3.5 |
| `F2-T7` | Contrato y garantía: reglas en src/lib/ con pruebas, incluido el caso «Cerrar exige registrar qué pasó con la garantía» | HU-02 | lógica | Alta | 4.5 |
| `F2-T8` | Contrato y garantía: pantalla (Contrato y aviso de fin) | HU-02 | ui | Alta | 6.5 |
| `F2-T9` | Contrato y garantía: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 2 |
| `F2-T10` | Contrato y garantía: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 2 |
| `F2-T11` | Acta con fotos: datos (actas(contrato_id, tipo), acta_fotos(acta_id, uri, ambiente)) con migración y consultas | HU-03 | datos | Alta | 3.5 |
| `F2-T12` | Acta con fotos: reglas en src/lib/ con pruebas, incluido el caso «Un acta firmada no se modifica» | HU-03 | lógica | Alta | 4.5 |
| `F2-T13` | Acta con fotos: pantalla (Acta por ambiente) | HU-03 | ui | Alta | 6.5 |
| `F2-T14` | Acta con fotos: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 2 |
| `F2-T15` | Acta con fotos: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 2 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Cobro mensual y recibos: datos (cargos(contrato_id, mes, monto), pagos(cargo_id, monto)) con migración y consultas | HU-04 | datos | Alta | 3.5 |
| `F3-T2` | Cobro mensual y recibos: reglas en src/lib/ con pruebas, incluido el caso «No se crea dos veces el cargo del mismo mes» | HU-04 | lógica | Alta | 4.5 |
| `F3-T3` | Cobro mensual y recibos: pantalla (Cobros del mes) | HU-04 | ui | Alta | 6.5 |
| `F3-T4` | Cobro mensual y recibos: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 2 |
| `F3-T5` | Cobro mensual y recibos: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 2 |
| `F3-T6` | Avisos de mora: datos (contratos(dia_pago, aviso_id)) con migración y consultas | HU-05 | datos | Alta | 2.5 |
| `F3-T7` | Avisos de mora: reglas en src/lib/ con pruebas, incluido el caso «Un pago parcial mantiene el saldo en mora» | HU-05 | lógica | Alta | 3 |
| `F3-T8` | Avisos de mora: pantalla (Lista de mora con WhatsApp) | HU-05 | ui | Alta | 4 |
| `F3-T9` | Avisos de mora: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 1 |
| `F3-T10` | Avisos de mora: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 1 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Inmuebles e inquilinos | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Contrato y garantía | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Acta con fotos | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15 |
| HU-04 | Cobro mensual y recibos | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Avisos de mora | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
