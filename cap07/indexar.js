// Capítulo 7 — Script de indexación (ejecutar una vez)
const { indexarDocumentos } = require('./rag-engine');
const DOCUMENTOS            = require('./documentos');

async function main() {
  console.log('🚀 Iniciando indexación...');
  console.log('⚠️  Consume créditos de la API (~$0.001)\n');
  await indexarDocumentos(DOCUMENTOS, 'indice-rag.json');
  console.log('✨ Listo. Ejecuta: node consultar.js');
}

main().catch(console.error);
