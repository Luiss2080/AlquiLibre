#!/usr/bin/env bash
# Crea los issues del plan de AlquiLibre. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Inmuebles e inquilinos" --body "Fase 2: Núcleo de la propuesta. Criterio: Cada inmueble muestra su inquilino actual e historial. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Contrato y garantía" --body "Fase 2: Núcleo de la propuesta. Criterio: Veo vigencia, monto y garantía entregada. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Acta con fotos" --body "Fase 2: Núcleo de la propuesta. Criterio: El acta guarda fotos y estado al entregar y devolver. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Cobro mensual y recibos" --body "Fase 3: Diferenciador. Criterio: Cada mes pagado genera un recibo en PDF. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Avisos de mora" --body "Fase 3: Diferenciador. Criterio: Aparecen los alquileres vencidos sin pago. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
