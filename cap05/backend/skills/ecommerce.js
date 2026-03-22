// Capítulo 5 — Skills de e-commerce (5 skills coordinados)
const { PRODUCTOS, DESCUENTOS } = require('../data/productos');

async function searchProducts({ query = null, categoria = null, precio_maximo = null, en_stock = null, limite = 5 }) {
  let resultados = [...PRODUCTOS];
  if (query) {
    const q = query.toLowerCase();
    resultados = resultados.filter(p => p.nombre.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q));
  }
  if (categoria) resultados = resultados.filter(p => p.categoria.toLowerCase() === categoria.toLowerCase());
  if (precio_maximo !== null) resultados = resultados.filter(p => p.precio <= precio_maximo);
  if (en_stock === true) resultados = resultados.filter(p => p.stock > 0);

  resultados = resultados.sort((a, b) => b.valoracion - a.valoracion).slice(0, limite);

  return {
    success: true,
    total_encontrados: resultados.length,
    productos: resultados.map(p => ({
      id: p.id, nombre: p.nombre,
      precio: p.precio,
      precio_con_iva: +(p.precio * 1.21).toFixed(2),
      disponibilidad: p.stock > 0 ? `${p.stock} unidades` : 'Agotado',
      categoria: p.categoria, valoracion: `${p.valoracion}/5`
    }))
  };
}

async function checkStock({ producto_id, cantidad_deseada = 1 }) {
  const producto = PRODUCTOS.find(p => p.id === producto_id);
  if (!producto) return { success: false, error: `No existe producto con ID "${producto_id}"` };
  const disponible = producto.stock >= cantidad_deseada;
  return {
    success: true, producto_id, nombre: producto.nombre,
    stock_actual: producto.stock, cantidad_solicitada: cantidad_deseada, disponible,
    mensaje: disponible ? `Hay ${producto.stock} unidades disponibles.` : `Solo quedan ${producto.stock} unidades.`
  };
}

async function applyDiscount({ codigo, subtotal }) {
  const descuento = DESCUENTOS[codigo.toUpperCase()];
  if (!descuento) return { success: false, error: `Código "${codigo}" no existe.` };
  if (!descuento.activo) return { success: false, error: `Código "${codigo}" no está activo.` };
  const ahorro = +(subtotal * (descuento.porcentaje / 100)).toFixed(2);
  return { success: true, codigo: codigo.toUpperCase(), porcentaje: descuento.porcentaje, subtotal_original: subtotal, ahorro, total_con_descuento: +(subtotal - ahorro).toFixed(2) };
}

async function calculateShipping({ total_pedido, pais = 'ES', urgente = false }) {
  const tarifas = {
    ES: { gratis_desde: 50, estandar: 3.99, urgente: 7.99, dias: '2-3' },
    EU: { gratis_desde: 75, estandar: 8.99, urgente: 14.99, dias: '4-7' }
  };
  const paises_eu = ['FR', 'DE', 'IT', 'PT', 'NL', 'BE'];
  const zona   = pais === 'ES' ? 'ES' : paises_eu.includes(pais) ? 'EU' : 'EU';
  const tarifa = tarifas[zona];
  const es_gratis = total_pedido >= tarifa.gratis_desde && !urgente;
  const coste     = es_gratis ? 0 : (urgente ? tarifa.urgente : tarifa.estandar);
  return {
    success: true, pais, tipo: urgente ? 'Urgente' : 'Estándar', coste_envio: coste,
    envio_gratis: es_gratis, plazo_estimado: urgente ? '24-48h' : `${tarifa.dias} días hábiles`
  };
}

async function createOrder({ items, email_cliente, codigo_descuento = null, pais_envio = 'ES', envio_urgente = false }) {
  let subtotal = 0;
  const itemsValidados = [];

  for (const item of items) {
    const producto = PRODUCTOS.find(p => p.id === item.producto_id);
    if (!producto) return { success: false, error: `Producto "${item.producto_id}" no encontrado.` };
    if (producto.stock < item.cantidad) return { success: false, error: `Stock insuficiente para "${producto.nombre}".` };
    const precioLinea = +(producto.precio * item.cantidad).toFixed(2);
    subtotal += precioLinea;
    itemsValidados.push({ producto_id: producto.id, nombre: producto.nombre, precio_unitario: producto.precio, cantidad: item.cantidad, subtotal_linea: precioLinea });
  }

  let total_con_descuento = subtotal;
  let descuento_aplicado  = null;
  if (codigo_descuento) {
    const r = await applyDiscount({ codigo: codigo_descuento, subtotal });
    if (r.success) { descuento_aplicado = r; total_con_descuento = r.total_con_descuento; }
  }

  const envio = await calculateShipping({ total_pedido: total_con_descuento, pais: pais_envio, urgente: envio_urgente });
  const total_final  = +(total_con_descuento + envio.coste_envio).toFixed(2);
  const numero_pedido = `ORD-${Date.now().toString(36).toUpperCase()}`;

  return {
    success: true, numero_pedido, estado: 'confirmado', email_cliente, items: itemsValidados,
    resumen_economico: { subtotal: +subtotal.toFixed(2), descuento: descuento_aplicado ? { codigo: descuento_aplicado.codigo, ahorro: descuento_aplicado.ahorro } : null, coste_envio: envio.coste_envio, total_final },
    envio: { tipo: envio.tipo, plazo: envio.plazo_estimado, pais: pais_envio },
    mensaje: `Pedido confirmado. Email de confirmación enviado a ${email_cliente}.`
  };
}

module.exports = { searchProducts, checkStock, applyDiscount, calculateShipping, createOrder };
