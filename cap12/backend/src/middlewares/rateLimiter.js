// Capítulo 12 — Rate limiter por usuario (peticiones + tokens diarios)
const db     = require('../config/database');
const config = require('../config');

const ventanas = new Map();

function rateLimiter(req, res, next) {
  const userId = req.usuario?.id;
  if (!userId) return next();

  const ahora   = Date.now();
  const ventana = ventanas.get(userId) || { count: 0, resetTime: ahora + config.RATE_LIMIT.VENTANA_MS };

  if (ahora > ventana.resetTime) { ventana.count = 0; ventana.resetTime = ahora + config.RATE_LIMIT.VENTANA_MS; }
  ventana.count++;
  ventanas.set(userId, ventana);

  if (ventana.count > config.RATE_LIMIT.MAX_PETICIONES) {
    return res.status(429).json({ error: 'Demasiadas peticiones', segundos_restantes: Math.ceil((ventana.resetTime - ahora) / 1000) });
  }

  const usuario = db.prepare('SELECT tokens_hoy, ultima_reset FROM usuarios WHERE id = ?').get(userId);
  const hoy     = new Date().toISOString().slice(0, 10);
  if (usuario.ultima_reset !== hoy) db.prepare('UPDATE usuarios SET tokens_hoy = 0, ultima_reset = ? WHERE id = ?').run(hoy, userId);
  if (usuario.tokens_hoy > config.RATE_LIMIT.MAX_TOKENS_DIA) {
    return res.status(429).json({ error: 'Límite diario de tokens alcanzado' });
  }

  res.setHeader('X-RateLimit-Limit', config.RATE_LIMIT.MAX_PETICIONES);
  res.setHeader('X-RateLimit-Remaining', Math.max(0, config.RATE_LIMIT.MAX_PETICIONES - ventana.count));
  next();
}

function registrarTokens(userId, tokens, tipo = 'chat') {
  const costos = { chat: 0.15, embedding: 0.02, agent: 0.15 };
  db.prepare('UPDATE usuarios SET tokens_hoy = tokens_hoy + ? WHERE id = ?').run(tokens, userId);
  db.prepare('INSERT INTO uso_tokens (usuario_id, tipo, tokens, costo_usd) VALUES (?, ?, ?, ?)').run(userId, tipo, tokens, (tokens / 1000000) * (costos[tipo] || 0.15));
}

module.exports = { rateLimiter, registrarTokens };
