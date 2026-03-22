// Capítulo 3 — Servidor Express con streaming SSE
// Ejecutar: node server.js
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const OpenAI  = require('openai');

const app    = express();
const openai = new OpenAI();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] }));
app.use(express.json());

const SYSTEM_PROMPT = `Eres un asistente de desarrollo de software experto y amigable.
Especialidades: JavaScript, Node.js, React, Python, bases de datos.
Reglas: responde en español, código comentado, ejemplos prácticos.`;

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages es obligatorio y debe ser un array.' });
  }

  const historialReciente = messages.slice(-20);

  res.setHeader('Content-Type',  'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection',    'keep-alive');
  res.flushHeaders();

  try {
    const stream = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...historialReciente
      ],
      max_tokens: 1500,
      temperature: 0.3,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
      if (chunk.choices[0]?.finish_reason === 'stop') {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      }
    }
  } catch (error) {
    const msg = error.status === 429 ? 'Demasiadas peticiones.' : 'Error al conectar con la IA.';
    res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
  } finally {
    res.end();
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Backend en http://localhost:${PORT}`);
  console.log(`📡 Chat: POST http://localhost:${PORT}/api/chat`);
});
