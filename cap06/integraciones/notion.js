// Capítulo 6 — Integración Notion simulada
const TAREAS = [];

async function crearTarea({ titulo, descripcion, prioridad, asignado, etiquetas = [] }) {
  await new Promise(r => setTimeout(r, 300));
  const tarea = { id: `notion_${Date.now()}`, titulo, descripcion, prioridad, asignado, etiquetas, estado: 'pendiente', creada: new Date().toISOString(), url: `https://notion.so/tarea-${Date.now()}` };
  TAREAS.push(tarea);
  console.log(`   📋 Notion: "${titulo}" [${prioridad}]`);
  return tarea;
}

async function obtenerTareas() { return TAREAS; }
module.exports = { crearTarea, obtenerTareas };
