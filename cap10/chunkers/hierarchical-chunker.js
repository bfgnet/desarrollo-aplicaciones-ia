// Capítulo 10 — Chunking jerárquico padre-hijo
function chunkearJerarquico(texto, opciones = {}) {
  const { tamanoHijo = 400, tamanoPadre = 1600, overlapHijo = 50, overlapPadre = 150 } = opciones;

  const chunkear = (txt, tam, overlap) => {
    const chunks = []; let inicio = 0;
    while (inicio < txt.length) {
      let fin = inicio + tam;
      if (fin < txt.length) {
        const mejor = Math.max(txt.lastIndexOf('\n', fin), txt.lastIndexOf('. ', fin));
        if (mejor > inicio + tam * 0.5) fin = mejor + 1;
      }
      const chunk = txt.slice(inicio, fin).trim();
      if (chunk.length > 30) chunks.push(chunk);
      inicio = fin - overlap;
    }
    return chunks;
  };

  const padres    = chunkear(texto, tamanoPadre, overlapPadre);
  const resultado = [];

  padres.forEach((padre, ip) => {
    const hijos = chunkear(padre, tamanoHijo, overlapHijo);
    hijos.forEach((hijo, ih) => {
      resultado.push({ texto_busqueda: hijo, texto_contexto: padre, padre_idx: ip, hijo_idx: ih, tipo: 'jerarquico' });
    });
  });

  return resultado;
}

module.exports = { chunkearJerarquico };
