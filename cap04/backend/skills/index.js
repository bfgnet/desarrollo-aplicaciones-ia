// Capítulo 4 — Registro central de skills
const { getWeather } = require('./weather');
const { calculate }  = require('./calculator');

const SKILLS_REGISTRY = [
  {
    definition: {
      type: 'function',
      function: {
        name: 'get_weather',
        description: `Obtiene condiciones meteorológicas actuales de cualquier ciudad.
Úsala para preguntas sobre tiempo, temperatura, clima o condiciones atmosféricas.`,
        parameters: {
          type: 'object',
          properties: {
            ciudad:   { type: 'string', description: 'Nombre de la ciudad' },
            unidades: { type: 'string', enum: ['celsius', 'fahrenheit'], description: 'Unidades de temperatura' }
          },
          required: ['ciudad']
        }
      }
    },
    executor: getWeather
  },
  {
    definition: {
      type: 'function',
      function: {
        name: 'calculate',
        description: `Evalúa expresiones matemáticas con precisión.
Úsala para cálculos aritméticos, porcentajes, conversiones numéricas.`,
        parameters: {
          type: 'object',
          properties: {
            expresion: { type: 'string', description: 'Expresión matemática. Ej: "150 * 1.21"' }
          },
          required: ['expresion']
        }
      }
    },
    executor: calculate
  }
];

module.exports = {
  definitions: SKILLS_REGISTRY.map(s => s.definition),
  executors:   Object.fromEntries(SKILLS_REGISTRY.map(s => [s.definition.function.name, s.executor]))
};
