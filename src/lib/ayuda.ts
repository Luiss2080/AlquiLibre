/** Preguntas frecuentes de la pantalla Ayuda (texto en tú, sin emojis). */
export const PREGUNTAS: { tema: string; pregunta: string; respuesta: string }[] = [
  { tema: 'Cobros', pregunta: '¿Cómo registro un pago?', respuesta: 'Toca el botón verde «Cobrar» de la barra inferior, elige al inquilino, revisa el período y el monto, y guarda. Se crea un recibo numerado al instante.' },
  { tema: 'Cobros', pregunta: '¿Puedo registrar un pago parcial?', respuesta: 'Sí. Escribe el monto que te dieron; el saldo del mes queda pendiente y puedes registrar el resto después. El recibo muestra cuánto falta.' },
  { tema: 'Cobros', pregunta: '¿Cuándo alguien aparece como moroso?', respuesta: 'Cuando pasó su día de cobro del mes y todavía tiene saldo. En Morosos ves los días de atraso y puedes avisarle por WhatsApp con tu mensaje.' },
  { tema: 'Recibos', pregunta: '¿Cómo comparto un recibo?', respuesta: 'Abre el recibo desde Recibos o desde el Historial y toca «Compartir PDF». En el teléfono se abre la hoja de compartir (WhatsApp, correo, Drive).' },
  { tema: 'Recibos', pregunta: '¿Se puede repetir un número de recibo?', respuesta: 'No. Los números son correlativos y únicos; si vuelves a imprimir un recibo, sale con el mismo número.' },
  { tema: 'Contratos', pregunta: '¿Qué pasa cuando un inquilino se va?', respuesta: 'Dalo de baja desde su detalle. La propiedad queda libre y su historial de pagos se conserva. Solo puedes borrar a un inquilino que no tenga pagos.' },
  { tema: 'Contratos', pregunta: '¿Cómo me entero de que vence un contrato?', respuesta: 'La app te avisa 30 y 7 días antes, y lo verás también en Notificaciones y en «Próximos vencimientos» del inicio.' },
  { tema: 'Equipo', pregunta: '¿Puede cobrar otra persona por mí?', respuesta: 'Sí. En Ajustes, Equipo, crea una cuenta de encargado de cobros. Cobra, emite recibos y avisa a morosos, pero no cambia contratos ni la configuración.' },
  { tema: 'Datos', pregunta: '¿Dónde se guardan mis datos?', respuesta: 'Solo en este teléfono, sin internet ni servidores. Haz un respaldo de vez en cuando desde Ajustes, Respaldo, y guárdalo en un lugar seguro.' },
  { tema: 'Datos', pregunta: 'Cambié de teléfono, ¿cómo paso mis datos?', respuesta: 'En el teléfono viejo crea un respaldo y compártelo. En el nuevo, entra con tu cuenta y usa «Restaurar respaldo» pegando el contenido del archivo.' },
  { tema: 'Cuenta', pregunta: 'Olvidé mi contraseña', respuesta: 'En la pantalla de inicio de sesión toca «¿Olvidaste tu contraseña?» y usa el código de recuperación que recibiste al crear la cuenta. Si eres encargado, pídele al dueño que te ponga una nueva.' },
  { tema: 'Reclamos', pregunta: '¿Para qué sirven los reclamos?', respuesta: 'Para anotar lo que te piden tus inquilinos (una ducha que gotea, una luz que no prende) y seguirlo de «Abierto» a «En curso» y «Resuelto», avisándoles por WhatsApp.' },
];

export const TEMAS = Array.from(new Set(PREGUNTAS.map((p) => p.tema)));

/** URL pública para reportar problemas de la app (ver SUPPORT.md). */
export const URL_REPORTAR = 'https://github.com/Luiss2080/AlquiLibre/issues/new/choose';
