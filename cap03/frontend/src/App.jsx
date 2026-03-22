// Capítulo 3 — App principal
import { useChat } from './hooks/useChat';
import ChatWindow from './components/ChatWindow';
import InputBar   from './components/InputBar';
import './App.css';

export default function App() {
  const { messages, isLoading, sendMessage, clearChat } = useChat();

  return (
    <div className="app">
      <header className="app-header">
        <h1>🤖 Asistente IA</h1>
        <button onClick={clearChat} className="btn-clear" disabled={isLoading}>
          Nueva conversación
        </button>
      </header>
      <main className="app-main">
        <ChatWindow messages={messages} />
      </main>
      <footer className="app-footer">
        <InputBar onSend={sendMessage} isLoading={isLoading} />
      </footer>
    </div>
  );
}
