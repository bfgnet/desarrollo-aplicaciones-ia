// Capítulo 1 — Chat con historial de conversación
// Ejecutar: node conversacion.js
require('dotenv').config();
const OpenAI = require('openai');
const readline = require('readline');

const openai = new OpenAI();

const historial = [
  {
    role: 'system',
    content: `Eres un asistente de programación experto y paciente.
              Responde siempre en español.
              Cuando des ejemplos de código, usa bloques de código con el lenguaje.
              Sé conciso pero completo.`
  }
];

async function chat(mensajeUsuario) {
  historial.push({ role: 'user', content: mensajeUsuario });

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: historial,
    max_tokens: 1000,
    temperature: 0.3
  });

  const respuesta = response.choices[0].message.content;
  historial.push({ role: 'assistant', content: respuesta });

  return respuesta;
}

async function iniciarChat() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('🤖 Asistente de programación iniciado. Escribe "salir" para terminar.\n');

  const preguntar = () => {
    rl.question('Tú: ', async (input) => {
      if (input.toLowerCase() === 'salir') {
        console.log('\n👋 ¡Hasta luego!');
        rl.close();
        return;
      }
      if (!input.trim()) { preguntar(); return; }
      try {
        const respuesta = await chat(input);
        console.log(`\n🤖 Asistente: ${respuesta}\n`);
      } catch (error) {
        console.error('❌ Error:', error.message);
      }
      preguntar();
    });
  };

  preguntar();
}

iniciarChat();
