// Capítulo 3 — Custom hook de chat con streaming y persistencia localStorage
import { useState, useCallback, useEffect } from 'react';

const API_URL    = 'http://localhost:3001/api/chat';
const STORAGE_KEY = 'chat-ia-historial';

const mensajeBienvenida = {
  id:          'welcome',
  role:        'assistant',
  content:     '¡Hola! Soy tu asistente de desarrollo. ¿En qué puedo ayudarte hoy?',
  isStreaming: false
};

export function useChat() {
  const [messages, setMessages] = useState(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      if (guardado) return JSON.parse(guardado).map(m => ({ ...m, isStreaming: false }));
    } catch { /* localStorage corrupto */ }
    return [mensajeBienvenida];
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const validos = messages.filter(m => m.content.trim() !== '');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(validos));
  }, [messages]);

  const sendMessage = useCallback(async (userText) => {
    if (!userText.trim() || isLoading) return;

    const userMessage = { id: Date.now().toString(), role: 'user', content: userText, isStreaming: false };
    const assistantId = (Date.now() + 1).toString();
    const placeholder = { id: assistantId, role: 'assistant', content: '', isStreaming: true };

    setMessages(prev => [...prev, userMessage, placeholder]);
    setIsLoading(true);

    try {
      const historial = [...messages, userMessage].map(m => ({ role: m.role, content: m.content }));

      const response = await fetch(API_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ messages: historial })
      });

      if (!response.ok) throw new Error(`Error del servidor: ${response.status}`);

      const reader  = response.body.getReader();
      const decoder = new TextDecoder();
      let acumulado = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const texto  = decoder.decode(value, { stream: true });
        const lineas = texto.split('\n');

        for (const linea of lineas) {
          if (!linea.startsWith('data: ')) continue;
          try {
            const evento = JSON.parse(linea.slice(6));
            if (evento.error)   acumulado = `❌ ${evento.error}`;
            else if (evento.content) acumulado += evento.content;
          } catch { /* ignorar */ }
        }

        setMessages(prev => prev.map(m =>
          m.id === assistantId ? { ...m, content: acumulado } : m
        ));
      }
    } catch (error) {
      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: '❌ No se pudo conectar con el servidor.' }
          : m
      ));
    } finally {
      setMessages(prev => prev.map(m =>
        m.id === assistantId ? { ...m, isStreaming: false } : m
      ));
      setIsLoading(false);
    }
  }, [messages, isLoading]);

  const clearChat = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setMessages([mensajeBienvenida]);
  }, []);

  return { messages, isLoading, sendMessage, clearChat };
}
