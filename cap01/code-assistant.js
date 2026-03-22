// Capítulo 1 — Asistente CLI con historial persistente
// Ejecutar: node code-assistant.js
require('dotenv').config();
const OpenAI = require('openai');
const readline = require('readline');
const fs = require('fs');

const openai = new OpenAI();
const HISTORIAL_FILE = 'historial-sesiones.json';

function cargarHistorialAnterior() {
  if (fs.existsSync(HISTORIAL_FILE)) {
    return JSON.parse(fs.readFileSync(HISTORIAL_FILE, 'utf-8'));
  }
  return [];
}

function guardarSesion(sesion) {
  const historialCompleto = cargarHistorialAnterior();
  historialCompleto.push({ fecha: new Date().toISOString(), mensajes: sesion });
  fs.writeFileSync(HISTORIAL_FILE, JSON.stringify(historialCompleto, null, 2));
}

const sesionActual = [{
  role: 'system',
  content: `Eres un asistente experto en programación web.
Especialidades: JavaScript, Node.js, React, PHP, Laravel.
Reglas: siempre en español, código comentado, ejemplos concretos.`
}];

async function chat(mensajeUsuario) {
  sesionActual.push({ role: 'user', content: mensajeUsuario });

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: sesionActual,
    max_tokens: 1500,
    temperature: 0.2
  });

  const respuesta = response.choices[0].message.content;
  sesionActual.push({ role: 'assistant', content: respuesta });

  return {
    respuesta,
    tokensUsados: response.usage.total_tokens,
    tokensEntrada: response.usage.prompt_tokens,
    tokensSalida: response.usage.completion_tokens
  };
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('╔════════════════════════════════════════╗');
  console.log('║     🤖 Code Assistant v1.0             ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('\nEscribe "salir" para terminar y guardar sesión.\n');

  let totalTokensSesion = 0;

  const preguntar = () => {
    rl.question('👤 Tú: ', async (input) => {
      if (input.toLowerCase() === 'salir') {
        guardarSesion(sesionActual);
        console.log(`\n💾 Sesión guardada en ${HISTORIAL_FILE}`);
        console.log(`📊 Tokens totales: ${totalTokensSesion}`);
        console.log('👋 ¡Hasta la próxima!\n');
        rl.close();
        return;
      }
      if (!input.trim()) { preguntar(); return; }
      try {
        const { respuesta, tokensUsados, tokensEntrada, tokensSalida } = await chat(input);
        totalTokensSesion += tokensUsados;
        console.log('\n🤖 Asistente:');
        console.log('─'.repeat(50));
        console.log(respuesta);
        console.log('─'.repeat(50));
        console.log(`📊 Tokens: ${tokensEntrada}+${tokensSalida}=${tokensUsados} | Costo: $${(tokensUsados * 0.00000015).toFixed(6)}\n`);
      } catch (error) {
        if (error.code === 'insufficient_quota') {
          console.error('❌ Sin crédito en la API.');
        } else {
          console.error('❌ Error:', error.message);
        }
      }
      preguntar();
    });
  };

  preguntar();
}

main();
