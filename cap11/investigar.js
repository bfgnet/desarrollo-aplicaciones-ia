// Capítulo 11 — Agente de investigación completo
// Ejecutar: node investigar.js
require('dotenv').config();
const { ejecutarAgente } = require('./motor-agente');

// Skills simulados para demo
const BASE_BUSQUEDA = {
  'frameworks ia': [{ titulo: 'LangChain - 100K stars', resumen: 'Framework más popular para LLMs. Chains, agents, RAG, 500+ integraciones.' }, { titulo: 'LlamaIndex - RAG especializado', resumen: 'Optimizado para RAG y gestión de datos en LLMs empresariales.' }, { titulo: 'CrewAI - Agentes multi-rol', resumen: 'Crea equipos de agentes especializados. Creció 300% en 2024.' }],
  'agentes tendencias': [{ titulo: 'El año de los agentes 2025', resumen: 'Los sistemas agénticos son la tendencia dominante. OpenAI, Anthropic y Google compiten.' }]
};

const NOTAS = [];

const SKILLS = [
  { name: 'web_search', description: 'Busca información en internet. Devuelve título y resumen de cada resultado.', parameters: { type: 'object', properties: { query: { type: 'string' }, num_resultados: { type: 'integer' } }, required: ['query'] } },
  { name: 'save_note',  description: 'Guarda una nota importante durante la investigación.', parameters: { type: 'object', properties: { titulo: { type: 'string' }, contenido: { type: 'string' }, etiquetas: { type: 'array', items: { type: 'string' } } }, required: ['titulo', 'contenido'] } },
  { name: 'read_notes', description: 'Lee las notas guardadas durante la investigación actual.', parameters: { type: 'object', properties: { filtro_etiqueta: { type: 'string' } } } },
  { name: 'create_report', description: 'Crea el informe final. Úsala SOLO cuando hayas completado la investigación.', parameters: { type: 'object', properties: { titulo: { type: 'string' }, contenido: { type: 'string' } }, required: ['titulo', 'contenido'] } }
];

const EJECUTORES = {
  web_search: async ({ query, num_resultados = 3 }) => {
    await new Promise(r => setTimeout(r, 300));
    const q = query.toLowerCase();
    const clave = Object.keys(BASE_BUSQUEDA).find(k => k.split(' ').some(p => q.includes(p)));
    return { success: true, query, resultados: clave ? BASE_BUSQUEDA[clave].slice(0, num_resultados) : [] };
  },
  save_note: async ({ titulo, contenido, etiquetas = [] }) => {
    NOTAS.push({ id: `n_${Date.now()}`, titulo, contenido, etiquetas });
    return { success: true, mensaje: `Nota "${titulo}" guardada` };
  },
  read_notes: async ({ filtro_etiqueta } = {}) => {
    const notas = filtro_etiqueta ? NOTAS.filter(n => n.etiquetas.includes(filtro_etiqueta)) : NOTAS;
    return { success: true, total: notas.length, notas: notas.map(n => ({ titulo: n.titulo, preview: n.contenido.slice(0, 150) })) };
  },
  create_report: async ({ titulo, contenido }) => {
    console.log(`\n📄 INFORME: "${titulo}"\n${'─'.repeat(60)}\n${contenido.slice(0, 500)}...\n${'─'.repeat(60)}`);
    return { success: true, titulo, longitud: contenido.length };
  }
};

async function main() {
  const objetivo = `Investiga los principales frameworks de IA para desarrollo de aplicaciones LLM en 2025.
Para cada uno: nombre, casos de uso principales y ventajas. Crea un informe completo en Markdown.`;

  const estado = await ejecutarAgente(objetivo, SKILLS, EJECUTORES, {
    maxIteraciones: 8, temperatura: 0.3,
    systemPrompt: `Eres un investigador de tecnología. Proceso: 1) Busca 2) Guarda notas 3) Lee notas 4) Crea informe. Responde en español.`,
    onAccion: async ({ nombre, argumentos }) => {
      if (nombre === 'web_search')    console.log(`     🔍 "${argumentos.query}"`);
      if (nombre === 'save_note')     console.log(`     📝 "${argumentos.titulo}"`);
      if (nombre === 'create_report') console.log(`     📄 Creando informe...`);
    }
  });

  console.log(`\n${estado.exito ? '✅' : '❌'} Agente ${estado.exito ? 'completado' : 'fallido'} en ${estado.duracion_segundos}s con ${estado.total_acciones} acciones`);
}

main().catch(console.error);
