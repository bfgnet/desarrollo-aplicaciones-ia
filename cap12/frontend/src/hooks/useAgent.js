// Capítulo 12 — Hook para gestión de agentes con streaming SSE
import { useState, useCallback, useRef } from 'react';

export function useAgent() {
  const [ejecutando, setEjecutando] = useState(false);
  const [eventos, setEventos]       = useState([]);
  const [resultado, setResultado]   = useState(null);
  const [error, setError]           = useState(null);
  const abortRef                    = useRef(null);

  const añadirEvento = useCallback((e) => setEventos(prev => [...prev, { ...e, timestamp: Date.now() }]), []);

  const ejecutarAgente = useCallback(async (objetivo, skills = []) => {
    setEjecutando(true); setEventos([]); setResultado(null); setError(null);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/agent/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body:   JSON.stringify({ objetivo, skills }),
        signal: controller.signal
      });

      if (!response.ok) { const e = await response.json(); throw new Error(e.error || 'Error al iniciar el agente'); }

      const reader  = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const texto = decoder.decode(value, { stream: true });
        for (const linea of texto.split('\n')) {
          if (!linea.startsWith('data: ')) continue;
          try {
            const evento = JSON.parse(linea.slice(6));
            añadirEvento(evento);
            if (evento.tipo === 'completado') setResultado(evento.resultado);
            else if (evento.tipo === 'error')  setError(evento.mensaje);
          } catch { /* ignorar */ }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') { setError(err.message); añadirEvento({ tipo: 'error', mensaje: err.message }); }
    } finally {
      setEjecutando(false); abortRef.current = null;
    }
  }, [añadirEvento]);

  const cancelar = useCallback(() => {
    abortRef.current?.abort();
    setEjecutando(false);
    añadirEvento({ tipo: 'cancelado', mensaje: 'Agente cancelado por el usuario' });
  }, [añadirEvento]);

  return { ejecutando, eventos, resultado, error, ejecutarAgente, cancelar };
}
