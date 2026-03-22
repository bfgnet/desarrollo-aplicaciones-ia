// Capítulo 7 — CLI interactivo de consultas RAG
const readline = require('readline');
const { cargarIndice, consultarRAG } = require('./rag-engine');

async function main() {
  const indice = cargarIndice('indice-rag.json');
  console.log(`\n📚 RAG listo — ${indice.length} fragmentos`);
  console.log('Escribe tu pregunta o "salir" para terminar.\n');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const preguntar = () => {
    rl.question('❓ Pregunta: ', async (input) => {
      if (input.toLowerCase() === 'salir') { rl.close(); return; }
      if (!input.trim()) { preguntar(); return; }
      try {
        const r = await consultarRAG(input, indice, { verbose: true });
        console.log('\n💬 RESPUESTA:\n' + '─'.repeat(60));
        console.log(r.respuesta);
        console.log('─'.repeat(60));
        if (r.fuentes.length) console.log('📎 Fuentes:', r.fuentes.join(' · '));
      } catch (e) { console.error('❌', e.message); }
      console.log();
      preguntar();
    });
  };
  preguntar();
}

main().catch(console.error);
