// Capítulo 11 — Memoria persistente entre sesiones de agente
const fs   = require('fs');
const path = require('path');

class MemoriaPersistente {
  constructor(idAgente, directorio = './memoria-agentes') {
    this.idAgente         = idAgente;
    this.archivoMemoria   = path.join(directorio, `${idAgente}.json`);
    if (!fs.existsSync(directorio)) fs.mkdirSync(directorio, { recursive: true });
    this.memoria = this._cargar();
  }

  _cargar() {
    if (fs.existsSync(this.archivoMemoria)) return JSON.parse(fs.readFileSync(this.archivoMemoria, 'utf-8'));
    return { id: this.idAgente, creada: new Date().toISOString(), episodios: [], conocimiento: {}, estadisticas: { completadas: 0, fallidas: 0, total_acciones: 0 } };
  }

  guardar() { fs.writeFileSync(this.archivoMemoria, JSON.stringify(this.memoria, null, 2)); }

  registrarEpisodio(objetivo, resultado, duracion, acciones) {
    this.memoria.episodios.unshift({ id: `ep_${Date.now()}`, fecha: new Date().toISOString(), objetivo: objetivo.slice(0, 100), exito: resultado.exito, duracion_s: duracion, num_acciones: acciones.length });
    this.memoria.episodios = this.memoria.episodios.slice(0, 50);
    resultado.exito ? this.memoria.estadisticas.completadas++ : this.memoria.estadisticas.fallidas++;
    this.memoria.estadisticas.total_acciones += acciones.length;
    this.guardar();
  }

  aprenderHecho(clave, valor, fuente = null) {
    this.memoria.conocimiento[clave] = { valor, fuente, aprendido: new Date().toISOString() };
    this.guardar();
  }

  obtenerContextoParaPrompt() {
    const eps = this.memoria.episodios.slice(0, 3);
    if (!eps.length) return '';
    let ctx = '\n\nEXPERIENCIAS ANTERIORES:\n';
    eps.forEach(e => { ctx += `${e.exito ? '✅' : '❌'} ${e.objetivo} (${e.duracion_s}s)\n`; });
    return ctx;
  }
}

module.exports = { MemoriaPersistente };
