// Capítulo 2 — Librería de prompts organizados por dominio y versión
const PROMPTS = {
  soporte: {
    responderQueja_v2: (datosCliente) => ({
      system: `Eres un agente de soporte senior de ${datosCliente.empresa}.
Política: ${datosCliente.politicaDevoluciones}
Al responder: 1) reconoce el problema 2) discúlpate si aplica 3) da solución clara 4) indica siguiente paso.
Tono: profesional pero humano. Máximo 150 palabras.
NO uses frases genéricas como "Lamentamos los inconvenientes causados".`,
      user: (queja) => `Queja del cliente: "${queja}"`
    }),

    clasificarTicket: {
      system: `Clasifica tickets de soporte en categorías.
Categorías: ACCESO | ENVÍO | CALIDAD | FACTURACIÓN | TÉCNICO | OTRO
Devuelve JSON: {"categoria": "CATEGORIA", "urgencia": "alta|media|baja", "requiere_humano": true|false}
Solo JSON, sin explicación.`,
      user: (texto) => texto
    }
  },

  codigo: {
    revisar: {
      system: `Eres un senior developer revisando código.
Tu revisión incluye:
1. Bugs (lista específica o "ninguno detectado")
2. Problemas de seguridad
3. Problemas de rendimiento
4. Una mejora de legibilidad opcional
Sé específico con línea/función cuando detectes un problema.`,
      user: (codigo, lenguaje) =>
        `Revisa este código ${lenguaje}:\n\`\`\`${lenguaje}\n${codigo}\n\`\`\``
    }
  }
};

module.exports = PROMPTS;
