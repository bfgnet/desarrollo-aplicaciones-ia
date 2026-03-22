// Capítulo 6 — Integración Slack simulada
const MENSAJES = [];

async function enviarMensaje({ canal, texto }) {
  await new Promise(r => setTimeout(r, 150));
  const msg = { id: `slack_${Date.now()}`, canal, texto, enviado: new Date().toISOString() };
  MENSAJES.push(msg);
  console.log(`   💬 Slack [#${canal}]: ${texto.slice(0, 80)}`);
  return msg;
}

async function enviarResumen({ canal, resumen }) {
  const texto = [
    `*📊 Resumen de procesamiento de emails*`,
    `• Procesados: ${resumen.procesados}`,
    `• Urgentes: ${resumen.urgentes}`,
    `• Tareas en Notion: ${resumen.tareas_creadas}`,
    resumen.errores > 0 ? `• ⚠️ Errores: ${resumen.errores}` : '• Sin errores'
  ].join('\n');
  return enviarMensaje({ canal, texto });
}

module.exports = { enviarMensaje, enviarResumen, MENSAJES };
