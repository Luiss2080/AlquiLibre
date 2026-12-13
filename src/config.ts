import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "alquiler",
  resumen: {"etiqueta":"Total cobrado","dinero":true,"sql":"SELECT COALESCE(SUM(monto),0) AS v FROM pagos WHERE inquilino_id = ?"},
  campos: [{"etiqueta":"Propiedad","tipo":"texto"},{"etiqueta":"Alquiler mensual (Bs)","tipo":"positivo"},{"etiqueta":"Inquilino","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"},{"etiqueta":"Día de cobro (1 a 28)","tipo":"positivo"},{"etiqueta":"Garantía (Bs)","tipo":"numero"}],
  insertar: [{"sql":"INSERT INTO propiedades (nombre, monto_mensual) VALUES (?, ?)","args":[0,1]},{"sql":"INSERT INTO inquilinos (propiedad_id, nombre, telefono, dia_cobro, fecha_ingreso, garantia) VALUES (?, ?, ?, ?, ?, ?)","args":["prev",2,3,4,"hoy",5]}],
  listar: "SELECT i.id, i.nombre AS titulo, COALESCE(p.nombre,'') || ' · cobra el día ' || i.dia_cobro AS detalle FROM inquilinos i LEFT JOIN propiedades p ON p.id = i.propiedad_id ORDER BY i.nombre",
  secciones: [{"titulo":"Pagos","campos":[{"etiqueta":"Periodo (ej. 2026-12)","tipo":"texto"},{"etiqueta":"Monto (Bs)","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO pagos (inquilino_id, periodo, monto, fecha, recibo_nro) VALUES (?, ?, ?, ?, (SELECT COALESCE(MAX(recibo_nro),0)+1 FROM pagos))","args":["id",0,1,"hoy"]},"listar":"SELECT id, periodo AS titulo, 'Recibo ' || recibo_nro || ' · Bs ' || monto AS detalle FROM pagos WHERE inquilino_id = ? ORDER BY id DESC"}],
};
