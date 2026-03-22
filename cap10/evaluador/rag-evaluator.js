// Capítulo 10 — Pipeline de evaluación RAG
require('dotenv').config();
const OpenAI = require('openai');
const fs     = require('fs');
const openai = new OpenAI();

const DATASET_EVALUACION = [
  { id: 'e01', pregunta: '¿Cuántos días tengo para devolver un producto?',         respuesta_esperada: '30 días naturales', doc_fuente: 'doc_001', tipo: 'factual_exacto' },
  { id: 'e02', pregunta: '¿Qué productos no se pueden devolver una vez abiertos?', respuesta_esperada: 'Auriculares y productos de higiene personal', doc_fuente: 'doc_001', tipo: 'lista' },
  { id: 'e03', pregunta: '¿Cuánta RAM necesito como mínimo para instalar el software?', respuesta_esperada: '8GB de RAM mínimo', doc_fuente: 'doc_002', tipo: 'factual_exacto' },
  { id: 'e04', pregunta: '¿Cuánto cuesta el plan Starter al mes con facturación anual?', respuesta_esperada: '29€ por usuario al mes', doc_fuente: 'doc_004', tipo: 'factual_numerico' },
  { id: 'e05', pregunta: '¿Cuándo caduca el enlace de restablecimiento de contraseña?', respuesta_esperada: '24 horas', doc_fuente: 'doc_003', tipo: 'factual_exacto' }
];

async function evaluarFaithfulness(respuesta, contexto) {
  const r = await openai.chat.completions.create({
    model: 'gpt-4o-mini', temperature: 0, response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: 'Evalúa si la respuesta está completamente soportada por el contexto.\nDevuelve JSON: {"score": 0-1, "veredicto": "fiel|parcialmente_fiel|no_fiel", "razon": "breve"}' },
      { role: 'user', content: `CONTEXTO:\n${contexto}\n\nRESPUESTA:\n${respuesta}` }
    ]
  });
  return JSON.parse(r.choices[0].message.content);
}

async function evaluarRelevancia(pregunta, respuesta) {
  const r = await openai.chat.completions.create({
    model: 'gpt-4o-mini', temperature: 0, response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: 'Evalúa si la respuesta responde la pregunta.\nDevuelve JSON: {"score": 0-1, "contiene_respuesta": true|false, "razon": "breve"}' },
      { role: 'user', content: `PREGUNTA: ${pregunta}\n\nRESPUESTA: ${respuesta}` }
    ]
  });
  return JSON.parse(r.choices[0].message.content);
}

function evaluarContextRecall(docFuenteEsperado, fragmentos) {
  const fuentes   = fragmentos.map(f => f.doc_id);
  const encontrado = fuentes.includes(docFuenteEsperado);
  return { score: encontrado ? 1 : 0, encontrado, fuente_esperada: docFuenteEsperado };
}

async function evaluarSistemaRAG(funcionRAG, opciones = {}) {
  const { dataset = DATASET_EVALUACION, archivoResultados = 'evaluacion-rag.json' } = opciones;
  console.log(`\n🧪 EVALUACIÓN RAG — ${dataset.length} preguntas\n` + '─'.repeat(65));

  const resultados = [];
  let tf = 0, tr = 0, trc = 0;

  for (const caso of dataset) {
    process.stdout.write(`⏳ "${caso.pregunta.slice(0, 50)}..."`);
    try {
      const inicio    = Date.now();
      const resultado = await funcionRAG(caso.pregunta);
      const latencia  = Date.now() - inicio;
      const { respuesta, fragmentos = [] } = resultado;
      const contexto   = fragmentos.map(f => f.preview || f.chunk || '').join('\n');

      const [faith, relev] = await Promise.all([evaluarFaithfulness(respuesta, contexto), evaluarRelevancia(caso.pregunta, respuesta)]);
      const recall = evaluarContextRecall(caso.doc_fuente, fragmentos);

      const scoreGlobal = faith.score * 0.4 + relev.score * 0.4 + recall.score * 0.2;
      tf += faith.score; tr += relev.score; trc += recall.score;

      resultados.push({ ...caso, metricas: { faithfulness: faith.score, relevancia: relev.score, context_recall: recall.score }, score_global: scoreGlobal, latencia_ms: latencia });
      const i = scoreGlobal >= 0.8 ? '🟢' : scoreGlobal >= 0.6 ? '🟡' : '🔴';
      console.log(` → ${i} ${(scoreGlobal*100).toFixed(0)}%`);
    } catch (e) {
      console.log(` → ❌ ${e.message}`);
      resultados.push({ ...caso, error: e.message, score_global: 0 });
    }
    await new Promise(r => setTimeout(r, 500));
  }

  const n = dataset.length;
  const informe = { timestamp: new Date().toISOString(), num_casos: n, metricas_promedio: { faithfulness: +(tf/n).toFixed(3), relevancia: +(tr/n).toFixed(3), context_recall: +(trc/n).toFixed(3), score_global: +((tf+tr+trc)/(n*3)).toFixed(3) }, resultados };
  fs.writeFileSync(archivoResultados, JSON.stringify(informe, null, 2));

  console.log('\n' + '═'.repeat(65));
  console.log(`  Faithfulness   : ${(tf/n*100).toFixed(1)}%`);
  console.log(`  Relevancia     : ${(tr/n*100).toFixed(1)}%`);
  console.log(`  Context Recall : ${(trc/n*100).toFixed(1)}%`);
  console.log(`  SCORE GLOBAL   : ${((tf+tr+trc)/(n*3)*100).toFixed(1)}%`);
  console.log('═'.repeat(65));
  return informe;
}

module.exports = { evaluarSistemaRAG, DATASET_EVALUACION };
