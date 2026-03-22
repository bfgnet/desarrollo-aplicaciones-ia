// Capítulo 6 — Pipeline de automatización de emails
// Ejecutar: node index.js
require('dotenv').config();
const OpenAI = require('openai');
const { obtenerEmailsPendientes, marcarComoLeido } = require('./integraciones/email');
const { crearTarea, obtenerTareas }                = require('./integraciones/notion');
const { enviarMensaje, enviarResumen }             = require('./integraciones/slack');

const openai = new OpenAI();

async function analizarEmailConIA(email) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini', temperature: 0,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: `Analiza el email y devuelve JSON:
{"tipo":"soporte_tecnico|consulta_comercial|feedback_positivo|spam|administrativo|otro","urgencia":"critica|alta|media|baja","sentimiento":"muy_negativo|negativo|neutro|positivo","requiere_accion":true|false,"puede_auto_responder":true|false,"departamento":"soporte|comercial|tecnologia|contabilidad|ninguno","resumen":"máximo 20 palabras","respuesta_sugerida":"string o null","razon_urgencia":"10 palabras máximo"}` },
      { role: 'user', content: `De: ${email.de}\nAsunto: ${email.asunto}\n\n${email.cuerpo}` }
    ]
  });
  return JSON.parse(response.choices[0].message.content);
}

function decidirAcciones(email, analisis) {
  const acciones = [{ tipo: 'marcar_leido', datos: { email_id: email.id } }];
  if (analisis.tipo === 'spam' || !analisis.requiere_accion) {
    acciones.push({ tipo: 'archivar', datos: { motivo: analisis.tipo } });
    return acciones;
  }
  if (analisis.tipo === 'feedback_positivo') {
    acciones.push({ tipo: 'notificar_slack', datos: { canal: 'feedback', mensaje: `🌟 Feedback de ${email.de}: "${analisis.resumen}"` } });
    return acciones;
  }
  if (analisis.requiere_accion) {
    acciones.push({ tipo: 'crear_tarea_notion', datos: { titulo: `[${analisis.tipo.toUpperCase()}] ${email.asunto}`, descripcion: `De: ${email.de}\nResumen: ${analisis.resumen}\n\n${email.cuerpo}`, prioridad: analisis.urgencia, asignado: analisis.departamento, etiquetas: [] } });
  }
  if (['critica', 'alta'].includes(analisis.urgencia)) {
    acciones.push({ tipo: 'notificar_slack', datos: { canal: analisis.urgencia === 'critica' ? 'alertas-criticas' : 'soporte', mensaje: `🚨 *Email ${analisis.urgencia.toUpperCase()}* de ${email.de}\n>${analisis.resumen}` } });
  }
  if (analisis.puede_auto_responder && analisis.respuesta_sugerida) {
    acciones.push({ tipo: 'enviar_respuesta', datos: { para: email.de, asunto: `Re: ${email.asunto}`, cuerpo: analisis.respuesta_sugerida } });
  }
  return acciones;
}

async function ejecutarAccion(accion, email) {
  switch (accion.tipo) {
    case 'marcar_leido':      await marcarComoLeido(accion.datos.email_id); break;
    case 'archivar':          console.log(`  📦 Archivado (${accion.datos.motivo}): ${email.asunto}`); break;
    case 'crear_tarea_notion': await crearTarea(accion.datos); break;
    case 'notificar_slack':   await enviarMensaje(accion.datos); break;
    case 'enviar_respuesta':  console.log(`  📤 Respuesta lista para ${accion.datos.para}`); break;
  }
}

async function procesarEmail(email) {
  console.log(`\n📧 "${email.asunto}" — de ${email.de}`);
  try {
    const analisis = await analizarEmailConIA(email);
    console.log(`  → ${analisis.tipo} | ${analisis.urgencia} | ${analisis.resumen}`);
    const acciones = decidirAcciones(email, analisis);
    for (const accion of acciones) await ejecutarAccion(accion, email).catch(e => console.error(`  ❌ ${accion.tipo}: ${e.message}`));
    return { email_id: email.id, exito: true, analisis };
  } catch (error) {
    console.error(`  ❌ Error: ${error.message}`);
    return { email_id: email.id, exito: false, error: error.message };
  }
}

async function ejecutarPipelineCompleto() {
  console.log('\n' + '═'.repeat(60));
  console.log('  🤖 PIPELINE DE AUTOMATIZACIÓN DE EMAILS');
  console.log('  ' + new Date().toLocaleString('es-ES'));
  console.log('═'.repeat(60));

  const inicio  = Date.now();
  const emails  = await obtenerEmailsPendientes();
  console.log(`\n📥 ${emails.length} emails pendientes`);
  if (!emails.length) { console.log('Bandeja vacía.'); return; }

  const resultados = [];
  for (const email of emails) {
    resultados.push(await procesarEmail(email));
    await new Promise(r => setTimeout(r, 500));
  }

  const tareas   = await obtenerTareas();
  const urgentes = resultados.filter(r => ['critica', 'alta'].includes(r.analisis?.urgencia)).length;
  const duracion = ((Date.now() - inicio) / 1000).toFixed(1);

  console.log('\n' + '═'.repeat(60));
  console.log(`  ✅ Procesados: ${emails.length} | Urgentes: ${urgentes} | Tareas: ${tareas.length} | ${duracion}s`);
  console.log('═'.repeat(60));

  await enviarResumen({ canal: 'operaciones', resumen: { procesados: emails.length, urgentes, tareas_creadas: tareas.length, errores: resultados.filter(r => !r.exito).length } });
}

module.exports = { ejecutarPipelineCompleto };

if (require.main === module) {
  ejecutarPipelineCompleto().then(() => console.log('\n✨ Pipeline completado\n')).catch(console.error);
}
