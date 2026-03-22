// Capítulo 12 — Configuración centralizada
require('dotenv').config();
module.exports = {
  PORT:        process.env.PORT || 3001,
  NODE_ENV:    process.env.NODE_ENV || 'development',
  JWT_SECRET:  process.env.JWT_SECRET || 'cambia-esto-en-produccion-minimo-32-chars',
  JWT_EXPIRES: process.env.JWT_EXPIRES || '7d',
  OPENAI_KEY:  process.env.OPENAI_API_KEY,
  MODELO_CHAT:  process.env.MODELO_CHAT  || 'gpt-4o-mini',
  MODELO_EMBED: process.env.MODELO_EMBED || 'text-embedding-3-small',
  RATE_LIMIT: { VENTANA_MS: 15 * 60 * 1000, MAX_PETICIONES: 100, MAX_TOKENS_DIA: 500000 },
  RAG_TOP_K:    4, RAG_UMBRAL: 0.25,
  AGENTE_MAX_ITER: 12, AGENTE_TIMEOUT_MS: 120000
};
