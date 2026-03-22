// Capítulo 3 — Burbuja de mensaje con cursor de streaming
export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`message-wrapper ${isUser ? 'user' : 'assistant'}`}>
      <div className="message-avatar">{isUser ? '👤' : '🤖'}</div>
      <div className={`message-bubble ${isUser ? 'bubble-user' : 'bubble-assistant'}`}>
        <div className="message-content">{message.content || ''}</div>
        {message.isStreaming && (
          <span className="streaming-cursor" aria-label="escribiendo">▌</span>
        )}
      </div>
    </div>
  );
}
