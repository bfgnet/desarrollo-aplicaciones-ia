// Capítulo 7 — Motor RAG completo
require('dotenv').config();
const OpenAI = require('openai');
const fs     = require('fs');

const openai = new OpenAI();

function similitudCoseno(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function dividirEnChunks(texto, tamano = 800, overlap = 100) {
  const chunks = [];
  let inicio = 0;
  while (inicio < texto.length) {
    let fin = inicio + tamano;
    if (fin < texto.length) {
      const mejor = Math.max(texto.lastIndexOf('\n', fin), texto.lastIndexOf('. ', fin));
      if (mejor > inicio + tamano * 0.5) fin = mejor + 1;
    }
    const chunk = texto.slice(inicio, fin).trim();
    if (chunk.length > 50) chunks.push(chunk);
    inicio = fin - overlap;
  }
  return chunks;
}

async function generarEmbeddingsBatch(textos) {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: textos.map(t => t.replace(/\n/g, ' '))
  });
  return response.data.map(d => d.embedding);
}

async function indexarDocumentos(documentos, archivoIndice = 'indice-rag.json') {
  console.log(`\n🗂️ Indexando ${documentos.length} documentos...\n`);
  const indice = [];

  for (const doc of documentos) {
    console.log(`  📄 ${doc.titulo}`);
    const chunks     = dividirEnChunks(doc.contenido);
    const embeddings = await generarEmbeddingsBatch(chunks);
    chunks.forEach((chunk, i) => {
      indice.push({ id: `${doc.id}_chunk_${i}`, doc_id: doc.id, titulo: doc.titulo, fuente: doc.fuente, chunk, embedding: embeddings[i], posicion: i });
    });
    await new Promise(r => setTimeout(r, 200));
  }

  fs.writeFileSync(archivoIndice, JSON.stringify(indice, null, 2));
  console.log(`\n✅ ${indice.length} chunks indexados → ${archivoIndice}\n`);
  return indice;
}

function cargarIndice(archivoIndice = 'indice-rag.json') {
  if (!fs.existsSync(archivoIndice)) throw new Error(`Índice no encontrado: ${archivoIndice}`);
  return JSON.parse(fs.readFileSync(archivoIndice, 'utf-8'));
}

async function buscarFragmentosRelevantes(consulta, indice, topK = 4, umbral = 0.3) {
  const response = await openai.embeddings.create({ model: 'text-embedding-3-small', input: consulta.replace(/\n/g, ' ') });
  const embConsulta = response.data[0].embedding;
  return indice
    .map(item => ({ ...item, similitud: similitudCoseno(embConsulta, item.embedding) }))
    .filter(r => r.similitud >= umbral)
    .sort((a, b) => b.similitud - a.similitud)
    .slice(0, topK);
}

async function generarRespuestaRAG(consulta, fragmentos) {
  if (!fragmentos.length) return { respuesta: 'No encontré información relevante en la documentación.', fuentes: [] };

  const contexto = fragmentos.map((f, i) => `[Fuente ${i+1}: ${f.titulo} — ${f.fuente}]\n${f.chunk}`).join('\n\n---\n\n');

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini', temperature: 0.1,
    messages: [
      { role: 'system', content: `Responde ÚNICAMENTE basándote en el contexto proporcionado.
Si la información no está en el contexto, di "No tengo esa información en la documentación disponible".
Cita siempre la fuente entre corchetes. Responde en español.` },
      { role: 'user', content: `CONTEXTO:\n${contexto}\n\nPREGUNTA: ${consulta}` }
    ]
  });

  return {
    respuesta: response.choices[0].message.content,
    fuentes:   [...new Set(fragmentos.map(f => `${f.titulo} (${f.fuente})`))],
    fragmentos: fragmentos.map(f => ({ titulo: f.titulo, similitud: (f.similitud*100).toFixed(1)+'%', preview: f.chunk.slice(0, 100)+'...' }))
  };
}

async function consultarRAG(consulta, indice, opciones = {}) {
  const { topK = 4, umbral = 0.3, verbose = false } = opciones;
  const fragmentos = await buscarFragmentosRelevantes(consulta, indice, topK, umbral);
  if (verbose) {
    console.log(`\n🔍 "${consulta}" → ${fragmentos.length} fragmentos`);
    fragmentos.forEach((f, i) => console.log(`  [${i+1}] ${f.titulo} — ${(f.similitud*100).toFixed(1)}%`));
  }
  return generarRespuestaRAG(consulta, fragmentos);
}

module.exports = { indexarDocumentos, cargarIndice, buscarFragmentosRelevantes, generarRespuestaRAG, consultarRAG, dividirEnChunks, generarEmbeddingsBatch };
