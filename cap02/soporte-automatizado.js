// Capítulo 2 — Pipeline de soporte automatizado
// Ejecutar: node soporte-automatizado.js
require('dotenv').config();
const OpenAI = require('openai');

const openai = new OpenAI();

const CONFIG_EMPRESA = {
  nombre: 'CloudShop',
  sector: 'e-commerce de electrónica',
  politicas: {
    devolucion: '30 días para devoluciones sin preguntas',
    garantia:   '2 años de garantía oficial',
    envio:      'Envío gratis en pedidos +50€, 2-3 días hábiles',
    soporte:    'Soporte disponible L-V de 9h a 18h'
  }
};

async function analizarTicket(textoTicket) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Analiza el ticket y devuelve ÚNICAMENTE JSON:
{
  "categoria": "ACCESO|ENVÍO|CALIDAD|FACTURACIÓN|TÉCNICO|CONSULTA|OTRO",
  "urgencia": "crítica|alta|media|baja",
  "sentimiento": "muy_negativo|negativo|neutro|positivo",
  "requiere_humano": true|false,
  "razon_humano": "string o null",
  "resumen": "máximo 15 palabras"
}`
      },
      { role: 'user', content: textoTicket }
    ],
    temperature: 0,
    response_format: { type: 'json_object' }
  });
  return JSON.parse(response.choices[0].message.content);
}

async function generarRespuesta(textoTicket, analisis) {
  const instruccion = analisis.requiere_humano
    ? 'Este caso requiere atención humana. Informa al cliente que un agente le contactará en menos de 2 horas.'
    : 'Resuelve el problema con la información de la política de la empresa.';

  const politicas = Object.entries(CONFIG_EMPRESA.politicas)
    .map(([k, v]) => `- ${k}: ${v}`).join('\n');

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Eres agente de soporte de ${CONFIG_EMPRESA.nombre} (${CONFIG_EMPRESA.sector}).
POLÍTICAS:\n${politicas}
REGLAS: tono empático, 100-180 palabras, paso de acción concreto al final.
${instruccion}
Firma: "Equipo de Soporte ${CONFIG_EMPRESA.nombre}"`
      },
      {
        role: 'user',
        content: `Ticket (${analisis.categoria}, ${analisis.urgencia}): "${textoTicket}"\nResumen: ${analisis.resumen}`
      }
    ],
    temperature: 0.4,
    max_tokens: 400
  });
  return response.choices[0].message.content;
}

async function procesarTicket(ticket) {
  console.log('\n' + '═'.repeat(60));
  console.log('📨 TICKET: ' + ticket);
  console.log('─'.repeat(60));

  const analisis = await analizarTicket(ticket);
  console.log(`Categoría: ${analisis.categoria} | Urgencia: ${analisis.urgencia} | Humano: ${analisis.requiere_humano ? '⚠️ SÍ' : '✅ No'}`);

  const respuesta = await generarRespuesta(ticket, analisis);
  console.log('\n💬 RESPUESTA GENERADA:\n' + '─'.repeat(60));
  console.log(respuesta);
  console.log('─'.repeat(60));
}

async function main() {
  const tickets = [
    'Hola, hice un pedido hace 5 días y aún no llegó. ¿Cuándo llegará?',
    'Llevo 3 semanas esperando el reembolso de 350€. Esto es una estafa.',
    'Al pagar con tarjeta me sale error 500. Ya pasó 3 veces.',
    '¿Hacéis envíos a Canarias y cuánto tarda?'
  ];

  for (const ticket of tickets) {
    await procesarTicket(ticket);
    await new Promise(r => setTimeout(r, 500));
  }
}

main().catch(console.error);
