// Capítulo 11 — Motor del agente con loop ReAct
require('dotenv').config();
const OpenAI = require('openai');
const openai = new OpenAI();

async function ejecutarAgente(objetivo, skills, ejecutores, opciones = {}) {
  const { maxIteraciones = 10, modelo = 'gpt-4o-mini', temperatura = 0.3, systemPrompt = null, onIteracion = null, onAccion = null, pausaEntreIter = 0, verbose = true } = opciones;

  const estado = { objetivo, iteracion: 0, acciones_realizadas: [], log: [], inicio: Date.now(), completado: false, exito: false, resultado_final: null };

  const registrar = (tipo, mensaje) => {
    estado.log.push({ timestamp: new Date().toISOString(), tipo, mensaje });
    if (verbose) {
      const ic = { info: '  ℹ️', accion: '  🔧', resultado: '  ✅', error: '  ❌', razon: '  🧠' };
      console.log(`${ic[tipo] || '  •'} [${estado.iteracion}] ${mensaje}`);
    }
  };

  const historial = [
    { role: 'system', content: systemPrompt || `Eres un agente autónomo. Analiza el objetivo, planifica pasos, ejecuta skills, analiza resultados y responde con resumen cuando termines. Responde en español.` },
    { role: 'user',   content: `OBJETIVO: ${objetivo}` }
  ];

  if (verbose) {
    console.log('\n' + '═'.repeat(65));
    console.log(`  🤖 AGENTE | Objetivo: ${objetivo.slice(0, 60)}...`);
    console.log(`  Skills: ${skills.map(s => s.function?.name || s.name).join(', ')}`);
    console.log('─'.repeat(65) + '\n');
  }

  while (estado.iteracion < maxIteraciones && !estado.completado) {
    estado.iteracion++;
    registrar('info', `Iteración ${estado.iteracion}/${maxIteraciones}`);
    if (onIteracion) await onIteracion(estado);

    try {
      const tools   = skills.map(s => s.type ? s : { type: 'function', function: s });
      const respuesta = await openai.chat.completions.create({ model, messages: historial, tools, tool_choice: 'auto', temperature });
      const mensaje   = respuesta.choices[0].message;
      const razon     = respuesta.choices[0].finish_reason;

      if (razon === 'stop') {
        estado.completado = true; estado.exito = true; estado.resultado_final = mensaje.content;
        registrar('resultado', 'Completado');
        if (verbose) { console.log('\n📋 RESULTADO:\n' + '─'.repeat(65) + '\n' + mensaje.content); }
        historial.push(mensaje);
        break;
      }

      if (razon === 'tool_calls') {
        historial.push(mensaje);
        const resultados = await Promise.all(
          mensaje.tool_calls.map(async (tc) => {
            const nombre = tc.function.name;
            const args   = JSON.parse(tc.function.arguments);
            registrar('accion', `${nombre}(${JSON.stringify(args).slice(0, 60)})`);
            if (onAccion) await onAccion({ nombre, argumentos: args, iteracion: estado.iteracion });
            const ejecutor = ejecutores[nombre];
            let resultado;
            try {
              resultado = ejecutor ? await ejecutor(args) : { error: `Skill "${nombre}" no disponible` };
              estado.acciones_realizadas.push({ iteracion: estado.iteracion, skill: nombre, args, exito: true });
            } catch (e) {
              resultado = { error: e.message };
              estado.acciones_realizadas.push({ iteracion: estado.iteracion, skill: nombre, args, exito: false, error: e.message });
              registrar('error', `${nombre}: ${e.message}`);
            }
            return { role: 'tool', tool_call_id: tc.id, content: JSON.stringify(resultado) };
          })
        );
        historial.push(...resultados);
        if (pausaEntreIter > 0) await new Promise(r => setTimeout(r, pausaEntreIter));
      }
    } catch (error) {
      registrar('error', error.message);
      if (error.status === 429) { await new Promise(r => setTimeout(r, 10000)); }
      else { estado.completado = true; estado.exito = false; estado.resultado_final = `Error: ${error.message}`; break; }
    }
  }

  if (!estado.completado) { estado.completado = true; estado.exito = false; estado.resultado_final = `Límite de ${maxIteraciones} iteraciones alcanzado.`; }
  estado.duracion_segundos = ((Date.now() - estado.inicio) / 1000).toFixed(1);
  estado.total_acciones    = estado.acciones_realizadas.length;

  if (verbose) {
    console.log('\n' + '═'.repeat(65));
    console.log(`  ⏱️ ${estado.duracion_segundos}s | 🔄 ${estado.iteracion} iteraciones | ${estado.exito ? '✅ Completado' : '❌ Fallido'}`);
    console.log('═'.repeat(65) + '\n');
  }

  return estado;
}

module.exports = { ejecutarAgente };
