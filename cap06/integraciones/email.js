// Capítulo 6 — Bandeja de entrada simulada
const BANDEJA = [
  { id: 'email_001', de: 'carlos@empresa.com', asunto: 'no puedo entrar a mi cuenta', cuerpo: 'Llevo desde ayer intentando acceder. Me sale credenciales incorrectas. Tengo presentación mañana. Urgente.', recibido: new Date(Date.now() - 3 * 3600000).toISOString(), leido: false },
  { id: 'email_002', de: 'info@proveedor.com', asunto: 'Actualización de tarifas 2025', cuerpo: 'Les comunicamos que nuestras tarifas de envío aumentarán un 8% el próximo trimestre.', recibido: new Date(Date.now() - 8 * 3600000).toISOString(), leido: false },
  { id: 'email_003', de: 'ana@cliente.es', asunto: 'Re: Pedido #45821', cuerpo: 'El pedido llegó perfectamente. ¡Gracias por la rapidez!', recibido: new Date(Date.now() - 1 * 3600000).toISOString(), leido: false },
  { id: 'email_004', de: 'cto@startup.io', asunto: 'Problema con la API - 500 en producción', cuerpo: 'El endpoint /api/v2/orders devuelve 500 intermitentemente desde las 9am. Adjunto logs. Necesito respuesta urgente.', recibido: new Date(Date.now() - 30 * 60000).toISOString(), leido: false },
  { id: 'email_005', de: 'newsletter@marketing.com', asunto: '10 estrategias de marketing', cuerpo: 'Newsletter semanal sobre SEO, email marketing y redes sociales...', recibido: new Date(Date.now() - 12 * 3600000).toISOString(), leido: false }
];

async function obtenerEmailsPendientes() {
  await new Promise(r => setTimeout(r, 200));
  return BANDEJA.filter(e => !e.leido);
}

async function marcarComoLeido(email_id) {
  const email = BANDEJA.find(e => e.id === email_id);
  if (email) email.leido = true;
}

module.exports = { obtenerEmailsPendientes, marcarComoLeido };
