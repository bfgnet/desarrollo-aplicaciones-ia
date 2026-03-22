// Capítulo 8 — Utilidades compartidas
require('dotenv').config();
const OpenAI = require('openai');
const openai = new OpenAI();

function similitudCoseno(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

async function generarEmbeddings(textos) {
  const r = await openai.embeddings.create({ model: 'text-embedding-3-small', input: textos });
  return r.data.map(d => d.embedding);
}

module.exports = { similitudCoseno, generarEmbeddings, openai };
