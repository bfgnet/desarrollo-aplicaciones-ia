// Capítulo 13 — Página de gestión de documentos
import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';

export default function DocsPage() {
  const [documentos, setDocumentos] = useState([]);
  const [subiendo, setSubiendo]     = useState(false);
  const [error, setError]           = useState('');
  const [dragOver, setDragOver]     = useState(false);

  const cargar = useCallback(async () => {
    try { setDocumentos(await api.get('/docs')); } catch (e) { setError(e.message); }
  }, []);

  useEffect(() => {
    cargar();
    const intervalo = setInterval(cargar, 5000); // polling para estado
    return () => clearInterval(intervalo);
  }, [cargar]);

  const subirArchivo = async (archivo) => {
    if (!archivo) return;
    setSubiendo(true); setError('');
    const form = new FormData();
    form.append('archivo', archivo);
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/docs`, {
        method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }, body: form
      });
      cargar();
    } catch (e) { setError('Error al subir: ' + e.message); }
    finally { setSubiendo(false); }
  };

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar este documento?')) return;
    try { await api.delete(`/docs/${id}`); setDocumentos(p => p.filter(d => d.id !== id)); }
    catch (e) { setError(e.message); }
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1>📚 Mis Documentos</h1>
      <p>Sube archivos TXT, MD o PDF para que el asistente pueda responder sobre ellos.</p>

      <div
        style={{ border: '2px dashed #ccc', borderRadius: 8, padding: '2rem', textAlign: 'center', margin: '1.5rem 0', cursor: 'pointer', background: dragOver ? '#f0f0f0' : 'transparent' }}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); subirArchivo(e.dataTransfer.files[0]); }}
      >
        <input type="file" accept=".txt,.md,.pdf" id="fi" style={{ display: 'none' }} onChange={e => subirArchivo(e.target.files[0])} disabled={subiendo} />
        <label htmlFor="fi" style={{ cursor: 'pointer' }}>
          {subiendo ? '⏳ Subiendo...' : '📎 Arrastra un archivo o haz clic para seleccionar'}
        </label>
      </div>

      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>❌ {error}</div>}

      {documentos.map(doc => (
        <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', border: '1px solid #eee', borderRadius: 6, marginBottom: '0.5rem' }}>
          <span>{doc.tipo === 'pdf' ? '📄' : '📝'}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 500 }}>{doc.nombre}</div>
            <div style={{ fontSize: '0.8rem', color: '#666' }}>
              {(doc.tamano_bytes / 1024).toFixed(1)} KB
              {doc.chunks_total > 0 && ` · ${doc.chunks_total} fragmentos`}
              {' · '}{doc.estado === 'procesando' ? '⏳ Indexando...' : doc.estado === 'listo' ? '✅ Listo' : '❌ Error'}
            </div>
          </div>
          <button onClick={() => eliminar(doc.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>🗑️</button>
        </div>
      ))}

      {documentos.length === 0 && !subiendo && (
        <p style={{ color: '#888', textAlign: 'center' }}>Aún no has subido ningún documento.</p>
      )}
    </div>
  );
}
