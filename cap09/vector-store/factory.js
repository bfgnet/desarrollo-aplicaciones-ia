// Capítulo 9 — Fábrica de vector stores (cambia backend con variable de entorno)
const { HNSWVectorStore } = require('./hnsw-store');

async function crearVectorStore(opciones = {}) {
  const backend = process.env.VECTOR_STORE_BACKEND || 'hnsw';
  console.log(`🗄️  Vector store: ${backend.toUpperCase()}`);

  let store;
  if (backend === 'pinecone') {
    const { PineconeVectorStore } = require('./pinecone-store');
    store = new PineconeVectorStore(opciones);
  } else {
    store = new HNSWVectorStore(opciones);
  }

  await store.inicializar();
  return store;
}

module.exports = { crearVectorStore };
