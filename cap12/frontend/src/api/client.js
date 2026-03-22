// Capítulo 12 — Cliente HTTP centralizado con JWT automático
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class APIClient {
  _getHeaders() {
    const token = localStorage.getItem('token');
    return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  }

  async _fetch(endpoint, opts = {}) {
    const res = await fetch(`${BASE_URL}${endpoint}`, { ...opts, headers: { ...this._getHeaders(), ...opts.headers } });
    if (res.status === 401) { localStorage.removeItem('token'); window.location.href = '/login'; return; }
    if (!res.ok) { const e = await res.json().catch(() => ({ error: 'Error de red' })); throw new Error(e.error || 'Error en la petición'); }
    return res;
  }

  async get(endpoint)           { return (await this._fetch(endpoint)).json(); }
  async post(endpoint, datos)   { return (await this._fetch(endpoint, { method: 'POST', body: JSON.stringify(datos) })).json(); }
  async delete(endpoint)        { return (await this._fetch(endpoint, { method: 'DELETE' })).json(); }
  async stream(endpoint, datos) { return this._fetch(endpoint, { method: 'POST', body: JSON.stringify(datos) }); }
}

export const api = new APIClient();
