// Capítulo 8 — Demostración de similitud semántica
const { similitudCoseno, generarEmbeddings } = require('./utils');

async function main() {
  const frases = [
    'Quiero devolver un producto',          // A
    'Me gustaría hacer una devolución',     // A (similar)
    'Cómo puedo retornar un artículo',      // A (similar)
    'Cuánto cuesta la suscripción',         // B
    'Precio del plan mensual',              // B (similar)
    'El software no funciona',              // C
    'Tengo un error en la aplicación',      // C (similar)
    'El cielo es de color azul'             // Outlier
  ];

  console.log('⏳ Generando embeddings...\n');
  const embs = await generarEmbeddings(frases);

  console.log('📊 SIMILITUDES:\n');
  const pares = [[0,1],[0,2],[0,3],[3,4],[0,7],[3,7]];
  pares.forEach(([i,j]) => {
    const sim   = similitudCoseno(embs[i], embs[j]);
    const barra = '█'.repeat(Math.round(sim * 20));
    const nivel = sim > 0.85 ? '🟢 Muy similar' : sim > 0.65 ? '🟡 Relacionado' : sim > 0.40 ? '🟠 Algo relacionado' : '🔴 Sin relación';
    console.log(`"${frases[i].slice(0,35).padEnd(35)}" ↔`);
    console.log(`"${frases[j].slice(0,35).padEnd(35)}"`);
    console.log(`${barra.padEnd(20)} ${(sim*100).toFixed(1)}% — ${nivel}\n`);
  });
}

main().catch(console.error);
