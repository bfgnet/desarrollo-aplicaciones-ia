// Capítulo 4 — Skill: calculadora segura (sin eval())
function calculate({ expresion }) {
  try {
    if (!/^[\d\s\+\-\*\/\(\)\.\,\%]+$/.test(expresion)) {
      return { success: false, error: 'Expresión contiene caracteres no permitidos' };
    }
    const normalizada = expresion.replace(',', '.');
    const resultado   = new Function(`"use strict"; return (${normalizada})`)();
    if (!isFinite(resultado)) return { success: false, error: 'Resultado no finito' };
    return { success: true, expresion, resultado: Math.round(resultado * 1000000) / 1000000 };
  } catch (error) {
    return { success: false, error: `No se pudo evaluar: ${error.message}` };
  }
}

module.exports = { calculate };
