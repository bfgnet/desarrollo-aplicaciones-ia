// Capítulo 8 — Clasificador sin entrenamiento usando embeddings
const { similitudCoseno, generarEmbeddings } = require('./utils');

const CATEGORIAS = {
  SOPORTE_TECNICO:      'Problemas técnicos, errores, bugs, crashes, instalación, la aplicación no funciona',
  FACTURACION:          'Precios, facturas, cobros, pagos, reembolsos, suscripciones, cancelar, cambiar plan',
  CUENTA_ACCESO:        'Problemas de login, contraseña olvidada, cuenta bloqueada, credenciales incorrectas',
  INFORMACION_PRODUCTO: 'Funcionalidades, características, diferencias entre planes, compatibilidad, cómo usar',
  OTRO:                 'Preguntas generales, saludos, sugerencias, feedback, temas sin categoría clara'
};

async function construirClasificador() {
  console.log('⏳ Construyendo clasificador...\n');
  const nombres      = Object.keys(CATEGORIAS);
  const descripciones = Object.values(CATEGORIAS);
  const embeddings    = await generarEmbeddings(descripciones);
  const resultado     = {};
  nombres.forEach((n, i) => { resultado[n] = embeddings[i]; });
  return resultado;
}

async function clasificar(texto, clasificador) {
  const [embTexto] = await generarEmbeddings([texto]);
  const sims = Object.entries(clasificador).map(([cat, emb]) => ({ cat, sim: similitudCoseno(embTexto, emb) }));
  sims.sort((a, b) => b.sim - a.sim);
  const [primera, segunda] = sims;
  const margen    = primera.sim - segunda.sim;
  const confianza = margen > 0.1 ? 'alta' : margen > 0.05 ? 'media' : 'baja';
  return { categoria: primera.cat, similitud: primera.sim, confianza };
}

async function main() {
  const clasificador = await construirClasificador();
  const textos = [
    'El programa se cierra solo cuando guardo',
    'No me devolvieron el dinero del pedido cancelado',
    'Puse mal la contraseña tres veces y no puedo entrar',
    '¿Cuántos usuarios tiene el plan empresarial?',
    'Buenos días, ¿tenéis descuentos para estudiantes?'
  ];

  console.log('🏷️ CLASIFICACIÓN AUTOMÁTICA\n' + '─'.repeat(65));
  for (const texto of textos) {
    const r = await clasificar(texto, clasificador);
    const icono = r.confianza === 'alta' ? '🟢' : r.confianza === 'media' ? '🟡' : '🔴';
    console.log(`"${texto}"`);
    console.log(`  → ${r.categoria} ${icono} (${(r.similitud*100).toFixed(1)}%, confianza: ${r.confianza})\n`);
  }
}

main().catch(console.error);
