// Capítulo 3 — Barra de entrada con auto-resize
import { useState, useRef, useCallback } from 'react';

export default function InputBar({ onSend, isLoading }) {
  const [texto, setTexto]     = useState('');
  const textareaRef           = useRef(null);

  const handleSend = useCallback(() => {
    const msg = texto.trim();
    if (!msg || isLoading) return;
    onSend(msg);
    setTexto('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [texto, isLoading, onSend]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }, [handleSend]);

  const handleChange = useCallback((e) => {
    setTexto(e.target.value);
    const el = textareaRef.current;
    if (el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 200) + 'px'; }
  }, []);

  return (
    <div className="input-bar">
      <textarea
        ref={textareaRef}
        value={texto}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Escribe tu mensaje... (Enter para enviar, Shift+Enter para nueva línea)"
        disabled={isLoading}
        rows={1}
        className="input-textarea"
      />
      <button
        onClick={handleSend}
        disabled={isLoading || !texto.trim()}
        className="btn-send"
        aria-label="Enviar"
      >
        {isLoading ? '⏳' : '➤'}
      </button>
    </div>
  );
}
