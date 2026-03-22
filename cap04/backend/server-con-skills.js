// Capítulo 4 — Servidor con skills y function calling
// Ejecutar: node server-con-skills.js
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const OpenAI  = require('openai');
const { definitions, executors } = require('./skills/index');

const app    = express();
const openai = new OpenAI();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] }));
app.use(express.json());

function mensajeProgreso(nombre, args) {
  const msgs = {
    get_weather: `Consultando el tiempo en ${args.ciudad}...`,
    calculate:   `Calculando ${args.expresion}...`
  };
  return msgs[nombre] || `Ejecutando ${nombre}...`;
}

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;
  if (!messages?.length) return res.status(400).json({ error: 'messages requerido' });

  res.setHeader('Content-Type',  'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection',    'keep-alive');
  res.flushHeaders();

  const historial = [
    { role: 'system', content: 'Eres un asistente inteligente con acceso a información en tiempo real. Responde en español.' },
    ...messages.slice(-20)
  ];

  try {
    let iteraciones = 0;

    while (iteraciones < 5) {
      iteraciones++;

      const respuesta = await openai.chat.completions.create({
        model: 'gpt-4o-mini', messages: historial, tools: definitions, tool_choice: 'auto', temperature: 0.3
      });

      const mensaje = respuesta.choices[0].message;
      const razon   = respuesta.choices[0].finish_reason;

      if (razon === 'stop') {
        const stream = await openai.chat.completions.create({
          model: 'gpt-4o-mini', messages: [...historial, mensaje], stream: true, temperature: 0.4
        });
        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta?.content;
          if (delta) res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
          if (chunk.choices[0]?.finish_reason === 'stop') res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        }
        break;
      }

      if (razon === 'tool_calls') {
        historial.push(mensaje);
        const resultados = await Promise.all(
          mensaje.tool_calls.map(async (tc) => {
            const nombre    = tc.function.name;
            const args      = JSON.parse(tc.function.arguments);
            res.write(`data: ${JSON.stringify({ status: mensajeProgreso(nombre, args) })}\n\n`);
            const ejecutor  = executors[nombre];
            const resultado = ejecutor ? await ejecutor(args) : { error: `Skill ${nombre} no disponible` };
            console.log(`[${nombre}]`, JSON.stringify(resultado).slice(0, 100));
            return { role: 'tool', tool_call_id: tc.id, content: JSON.stringify(resultado) };
          })
        );
        historial.push(...resultados);
      }
    }
  } catch (error) {
    res.write(`data: ${JSON.stringify({ error: 'Error interno del servidor.' })}\n\n`);
  } finally {
    res.end();
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', skills: Object.keys(executors) }));

app.listen(3001, () => console.log('🚀 Servidor con skills en http://localhost:3001'));
