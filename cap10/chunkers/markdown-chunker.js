// Capítulo 10 — Chunking respetando estructura Markdown
function chunkearMarkdown(texto, opciones = {}) {
  const { tamanoMaximo = 1200, incluirContexto = true } = opciones;
  const lineas = texto.split('\n');
  const chunks = [];
  let seccionActual = [], tituloActual = '', tituloPadre = '', nivelActual = 0;

  const guardarSeccion = () => {
    const contenido = seccionActual.join('\n').trim();
    if (contenido.length < 30) return;

    if (contenido.length > tamanoMaximo) {
      const parrafos = contenido.split(/\n\n+/);
      let acum = '', num = 0;
      for (const p of parrafos) {
        if ((acum + p).length > tamanoMaximo && acum.length > 0) {
          chunks.push({ tipo: 'seccion', titulo: tituloActual, padre: tituloPadre, nivel: nivelActual, subchunk: num, texto: incluirContexto && tituloPadre ? `[Contexto: ${tituloPadre} > ${tituloActual}]\n\n${acum.trim()}` : acum.trim() });
          num++; acum = p + '\n\n';
        } else { acum += p + '\n\n'; }
      }
      if (acum.trim().length > 30) chunks.push({ tipo: 'seccion', titulo: tituloActual, padre: tituloPadre, nivel: nivelActual, subchunk: num, texto: incluirContexto && tituloPadre ? `[Contexto: ${tituloPadre} > ${tituloActual}]\n\n${acum.trim()}` : acum.trim() });
    } else {
      chunks.push({ tipo: 'seccion', titulo: tituloActual, padre: tituloPadre, nivel: nivelActual, subchunk: 0, texto: incluirContexto && tituloPadre ? `[Contexto: ${tituloPadre} > ${tituloActual}]\n\n${contenido}` : contenido });
    }
    seccionActual = [];
  };

  for (const linea of lineas) {
    const h1 = linea.match(/^# (.+)/), h2 = linea.match(/^## (.+)/), h3 = linea.match(/^### (.+)/);
    if (h1) { guardarSeccion(); tituloPadre = ''; tituloActual = h1[1]; nivelActual = 1; seccionActual = [linea]; }
    else if (h2) { guardarSeccion(); tituloPadre = tituloActual || tituloPadre; tituloActual = h2[1]; nivelActual = 2; seccionActual = [linea]; }
    else if (h3) { guardarSeccion(); tituloActual = h3[1]; nivelActual = 3; seccionActual = [linea]; }
    else { seccionActual.push(linea); }
  }
  guardarSeccion();
  return chunks;
}

module.exports = { chunkearMarkdown };
