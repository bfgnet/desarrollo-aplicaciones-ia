// Capítulo 2 — Demo del sistema de prompts
// Ejecutar: node app.js
require('dotenv').config();
const OpenAI = require('openai');
const PROMPTS = require('./prompt-manager');

const openai = new OpenAI();

async function ejecutarPrompt(systemPrompt, userPrompt, opciones = {}) {
  const { modelo = 'gpt-4o-mini', temperatura = 0.3, maxTokens = 500, esJSON = false } = opciones;

  const response = await openai.chat.completions.create({
    model: modelo,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user',   content: userPrompt }
    ],
    temperature: temperatura,
    max_tokens:  maxTokens,
    response_format: esJSON ? { type: 'json_object' } : { type: 'text' }
  });

  const contenido = response.choices[0].message.content;
  if (esJSON) {
    try { return JSON.parse(contenido); } catch { throw new Error(`JSON inválido: ${contenido}`); }
  }
  return contenido;
}

async function demo() {
  const configEmpresa = {
    empresa: 'TechStore España',
    politicaDevoluciones: 'Reemplazo o reembolso en 30 días sin preguntas'
  };

  console.log('═══════════════════════════════════════════');
  console.log('  Demo del Sistema de Prompts');
  console.log('═══════════════════════════════════════════\n');

  // Test 1: Respuesta a queja
  console.log('📧 TEST 1: Respuesta a queja\n');
  const configSoporte = PROMPTS.soporte.responderQueja_v2(configEmpresa);
  const queja = 'El auricular llegó sin caja y con arañazos. Pagué 120€ por esto.';
  const respuesta = await ejecutarPrompt(configSoporte.system, configSoporte.user(queja), { temperatura: 0.4 });
  console.log('Queja:', queja);
  console.log('\nRespuesta:\n' + '─'.repeat(50));
  console.log(respuesta);

  // Test 2: Clasificar tickets
  console.log('\n\n🏷️ TEST 2: Clasificación de tickets\n');
  const tickets = [
    'No puedo entrar a mi cuenta desde ayer',
    '¿Por qué me cobrasteis dos veces?',
    'La app se cuelga al abrir el menú'
  ];
  for (const ticket of tickets) {
    const clf = await ejecutarPrompt(
      PROMPTS.soporte.clasificarTicket.system,
      PROMPTS.soporte.clasificarTicket.user(ticket),
      { temperatura: 0, esJSON: true }
    );
    console.log(`"${ticket}"`);
    console.log(`  → ${clf.categoria} | ${clf.urgencia} | humano: ${clf.requiere_humano}\n`);
  }

  // Test 3: Revisión de código
  console.log('\n🔍 TEST 3: Revisión de código\n');
  const codigoMalo = `async function getUser(id) {
  const result = await db.query("SELECT * FROM users WHERE id = " + id);
  return result[0];
}`;
  const revision = await ejecutarPrompt(
    PROMPTS.codigo.revisar.system,
    PROMPTS.codigo.revisar.user(codigoMalo, 'javascript'),
    { temperatura: 0.1, maxTokens: 600 }
  );
  console.log('Código revisado:');
  console.log(codigoMalo);
  console.log('\nRevisión:\n' + '─'.repeat(50));
  console.log(revision);
}

demo().catch(console.error);
