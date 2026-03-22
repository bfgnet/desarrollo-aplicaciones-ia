// Capítulo 9 — VectorStore local con HNSW
const HNSWLib = require('hnswlib-node');
const fs      = require('fs');
const path    = require('path');

class HNSWVectorStore {
  constructor(opciones = {}) {
    this.opciones = { dimensiones: 1536, maxElementos: 100000, m: 16, efConstruction: 200, efSearch: 50, directorioIndice: './indice-hnsw', ...opciones };
    this.index    = null;
    this.metadata = [];
    this.contador = 0;
  }

  async inicializar() {
    this.index = new HNSWLib.HierarchicalNSW('cosine', this.opciones.dimensiones);
    const archBin  = path.join(this.opciones.directorioIndice, 'hnsw.bin');
    const archMeta = path.join(this.opciones.directorioIndice, 'metadata.json');

    if (fs.existsSync(archBin) && fs.existsSync(archMeta)) {
      this.index.readIndexSync(archBin);
      this.metadata = JSON.parse(fs.readFileSync(archMeta, 'utf-8'));
      this.contador = this.metadata.length;
      console.log(`✅ HNSW cargado: ${this.contador} vectores`);
    } else {
      this.index.initIndex(this.opciones.maxElementos, this.opciones.m, this.opciones.efConstruction);
      this.index.setEf(this.opciones.efSearch);
      if (!fs.existsSync(this.opciones.directorioIndice)) fs.mkdirSync(this.opciones.directorioIndice, { recursive: true });
      console.log('✅ HNSW creado (vacío)');
    }
    return this;
  }

  async insertar(vector, metadata) {
    const id = this.contador;
    this.index.addPoint(vector, id);
    this.metadata.push({ id, ...metadata });
    this.contador++;
    return id;
  }

  async insertarBatch(vectores, metadatas) {
    const ids = [];
    for (let i = 0; i < vectores.length; i++) ids.push(await this.insertar(vectores[i], metadatas[i]));
    return ids;
  }

  async buscar(vectorConsulta, topK = 5) {
    if (!this.index || this.contador === 0) return [];
    const k = Math.min(topK, this.contador);
    const r = this.index.searchKnn(vectorConsulta, k);
    return r.neighbors.map((id, i) => ({ ...this.metadata[id], similitud: 1 - r.distances[i] }))
      .sort((a, b) => b.similitud - a.similitud);
  }

  guardar() {
    const archBin  = path.join(this.opciones.directorioIndice, 'hnsw.bin');
    const archMeta = path.join(this.opciones.directorioIndice, 'metadata.json');
    this.index.writeIndexSync(archBin);
    fs.writeFileSync(archMeta, JSON.stringify(this.metadata, null, 2));
    console.log(`💾 HNSW guardado: ${this.contador} vectores`);
  }

  limpiar() {
    if (fs.existsSync(this.opciones.directorioIndice)) fs.rmSync(this.opciones.directorioIndice, { recursive: true });
    this.index = null; this.metadata = []; this.contador = 0;
  }

  estadisticas() {
    return { total_vectores: this.contador, dimensiones: this.opciones.dimensiones, tipo_metrica: 'coseno', m: this.opciones.m };
  }
}

module.exports = { HNSWVectorStore };
