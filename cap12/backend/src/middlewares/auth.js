// Capítulo 12 — Middleware de autenticación JWT
const jwt    = require('jsonwebtoken');
const config = require('../config');
const db     = require('../config/database');

function autenticar(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Token requerido' });
  try {
    const payload = jwt.verify(auth.slice(7), config.JWT_SECRET);
    const usuario = db.prepare('SELECT id, email, nombre, plan, tokens_hoy FROM usuarios WHERE id = ?').get(payload.id);
    if (!usuario) return res.status(401).json({ error: 'Usuario no encontrado' });
    req.usuario = usuario;
    next();
  } catch (e) {
    return res.status(401).json({ error: e.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido' });
  }
}

module.exports = { autenticar };
