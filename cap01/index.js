// Capítulo 1 — Primera llamada a la API de OpenAI
// Ejecutar: node index.js
require('dotenv').config();
const OpenAI = require('openai');

const openai = new OpenAI();

async function preguntarleALaIA(pregunta) {
  console.log(`\n🤔 Pregunta: ${pregunta}`);
  console.log('⏳ Esperando respuesta...\n');

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'Eres un asistente de programación amigable. Responde siempre en español, de forma clara y concisa.'
      },
      { role: 'user', content: pregunta }
    ],
    max_tokens: 500,
    temperature: 0.3
  });

  const respuesta = response.choices[0].message.content;
  const tokensUsados = response.usage.total_tokens;

  console.log(`✅ Respuesta:\n${respuesta}`);
  console.log(`\n📊 Tokens usados: ${tokensUsados}`);

  return respuesta;
}

preguntarleALaIA('¿Cuál es la diferencia entre let, const y var en JavaScript?');
