// Capítulo 5 — Base de datos simulada de productos y descuentos
const PRODUCTOS = [
  { id: 'P001', nombre: 'Teclado mecánico RGB TKL',     precio: 89.99,  stock: 12, categoria: 'periféricos',     valoracion: 4.7 },
  { id: 'P002', nombre: 'Monitor LG 27" 4K IPS',        precio: 349.00, stock: 3,  categoria: 'monitores',       valoracion: 4.9 },
  { id: 'P003', nombre: 'Ratón inalámbrico ergonómico',  precio: 49.99,  stock: 25, categoria: 'periféricos',     valoracion: 4.5 },
  { id: 'P004', nombre: 'Auriculares Sony WH-1000XM5',   precio: 279.00, stock: 8,  categoria: 'audio',           valoracion: 4.8 },
  { id: 'P005', nombre: 'Webcam Logitech StreamCam',     precio: 149.99, stock: 0,  categoria: 'periféricos',     valoracion: 4.3 },
  { id: 'P006', nombre: 'SSD Samsung 1TB NVMe',          precio: 79.99,  stock: 30, categoria: 'almacenamiento',  valoracion: 4.9 },
  { id: 'P007', nombre: 'RAM Corsair 32GB DDR5',         precio: 119.00, stock: 15, categoria: 'componentes',     valoracion: 4.6 },
  { id: 'P008', nombre: 'Hub USB-C 10 puertos',          precio: 39.99,  stock: 50, categoria: 'accesorios',      valoracion: 4.4 },
  { id: 'P009', nombre: 'Alfombrilla XXL gaming',        precio: 24.99,  stock: 40, categoria: 'accesorios',      valoracion: 4.2 },
  { id: 'P010', nombre: 'Silla gaming ErgoMax Pro',      precio: 399.00, stock: 5,  categoria: 'mobiliario',      valoracion: 4.7 }
];

const DESCUENTOS = {
  'VERANO25': { porcentaje: 25, descripcion: '25% descuento verano', activo: true },
  'NUEVO10':  { porcentaje: 10, descripcion: '10% bienvenida',       activo: true },
  'FLASH50':  { porcentaje: 50, descripcion: '50% Flash sale',       activo: false }
};

module.exports = { PRODUCTOS, DESCUENTOS };
