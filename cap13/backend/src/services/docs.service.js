// Capítulo 13 — Servicio de documentos: subida, indexación y búsqueda RAG
const fs     = require('fs');
const path   = require('path');
const OpenAI = require('openai');
const db     = require('../config/database');
const config = require('../config');

const openai      = new OpenAI({ apiKey: config.OPENAI_KEY });
const UPLOADS_DIR = path.join(__dirname, '../../../data/uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function dividirEnChunks(texto, tam = 800, overlap = 100) {
  const chunks = []; let inicio = 0;
  while (inicio < texto.length) {
    let fin = inicio + tam;
    if (fin < texto.length) {
      const mejor = Math.max(texto.lastIndexOf('\n', fin), texto.lastIndexOf('. ', fin));
      if (mejor > inicio + tam * 0.5) fin = mejor + 1;
    }
    const chunk = texto.slice(inicio, fin).trim();
    if (chunk.length > 30) chunks.push(chunk);
    inicio = fin - overlap;
  }
  return chunks;
}

function obtenerRutaIndice(usuarioId) {
  const dir = path.join(__dirname, '../../../data/indices', String(usuarioId));
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'indice.json');
}

function cargarIndiceUsuario(usuarioId) {
  const ruta = obtenerRutaIndice(usuarioId);
  return fs.existsSync(ruta) ? JSON.parse(fs.readFileSync(ruta, 'utf-8')) : [];
}

function guardarIndiceUsuario(usuarioId, indice) {
  fs.writeFileSync(obtenerRutaIndice(usuarioId), JSON.stringify(indice));
}

function similitudCoseno(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

async function procesarDocumento(docId, usuarioId) {
  const doc = db.prepare('SELECT * FROM documentos WHERE id = ? AND usuario_id = ?').get(docId, usuarioId);
  if (!doc) throw new Error('Documento no encontrado');
  const rutaArchivo = path.join(UPLOADS_DIR, `${usuarioId}_${docId}_${doc.nombre}`);

  try {
    const texto  = fs.readFileSync(rutaArchivo, 'utf-8');
    const chunks = dividirEnChunks(texto);
    if (!chunks.length) throw new Error('No se pudo extraer texto');

    const BATCH = 50;
    const embeddings = [];
    for (let i = 0; i < chunks.length; i += BATCH) {
      const resp = await openai.embeddings.create({ model: config.MODELO_EMBED, input: chunks.slice(i, i + BATCH).map(t => t.replace(/\n/g, ' ')) });
      embeddings.push(...resp.data.map(d => d.embedding));
      await new Promise(r => setTimeout(r, 200));
    }

    const indiceActual = cargarIndiceUsuario(usuarioId).filter(e => e.doc_id !== docId);
    const nuevosChunks = chunks.map((chunk, i) => ({ id: `doc${docId}_chunk${i}`, doc_id: docId, nombre_doc: doc.nombre, chunk, embedding: embeddings[i], posicion: i }));
    guardarIndiceUsuario(usuarioId, [...indiceActual, ...nuevosChunks]);

    db.prepare('UPDATE documentos SET estado = \'listo\', chunks_total = ?, indexado = CURRENT_TIMESTAMP WHERE id = ?').run(chunks.length, docId);
    console.log(`✅ Doc ${docId}: ${chunks.length} chunks`);
    return { chunks: chunks.length };
  } catch (error) {
    db.prepare('UPDATE documentos SET estado = \'error\', error_msg = ? WHERE id = ?').run(error.message, docId);
    throw error;
  }
}

async function buscarEnDocumentosUsuario(usuarioId, consulta, topK = 4, umbral = 0.25) {
  const indice = cargarIndiceUsuario(usuarioId);
  if (!indice.length) return [];
  const resp = await openai.embeddings.create({ model: config.MODELO_EMBED, input: consulta.replace(/\n/g, ' ') });
  const emb  = resp.data[0].embedding;
  return indice.map(e => ({ ...e, similitud: similitudCoseno(emb, e.embedding) }))
    .filter(e => e.similitud >= umbral).sort((a, b) => b.similitud - a.similitud).slice(0, topK);
}

async function subirDocumento(req, res) {
  const archivo = req.file;
  if (!archivo) return res.status(400).json({ error: 'No se recibió archivo' });
  const result  = db.prepare('INSERT INTO documentos (usuario_id, nombre, tipo, tamano_bytes, estado) VALUES (?, ?, ?, ?, \'procesando\')').run(req.usuario.id, archivo.originalname, archivo.mimetype.split('/')[1], archivo.size);
  const docId   = result.lastInsertRowid;
  fs.renameSync(archivo.path, path.join(UPLOADS_DIR, `${req.usuario.id}_${docId}_${archivo.originalname}`));
  procesarDocumento(docId, req.usuario.id).catch(e => console.error('Error indexando:', e.message));
  res.status(201).json({ id: docId, nombre: archivo.originalname, estado: 'procesando' });
}

function listarDocumentos(req, res) {
  const docs = db.prepare('SELECT id, nombre, tipo, tamano_bytes, estado, chunks_total, subido, indexado FROM documentos WHERE usuario_id = ? ORDER BY subido DESC').all(req.usuario.id);
  res.json(docs);
}

function eliminarDocumento(req, res) {
  const doc = db.prepare('SELECT * FROM documentos WHERE id = ? AND usuario_id = ?').get(req.params.id, req.usuario.id);
  if (!doc) return res.status(404).json({ error: 'Documento no encontrado' });
  db.prepare('DELETE FROM documentos WHERE id = ?').run(req.params.id);
  const indice = cargarIndiceUsuario(req.usuario.id).filter(e => e.doc_id !== parseInt(req.params.id));
  guardarIndiceUsuario(req.usuario.id, indice);
  const ruta = path.join(UPLOADS_DIR, `${req.usuario.id}_${req.params.id}_${doc.nombre}`);
  if (fs.existsSync(ruta)) fs.unlinkSync(ruta);
  res.json({ mensaje: 'Documento eliminado' });
}

module.exports = { subirDocumento, listarDocumentos, eliminarDocumento, buscarEnDocumentosUsuario, cargarIndiceUsuario };
