// Capítulo 12 — Hook de autenticación con Context
import { useState, useEffect, createContext, useContext } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario]   = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) { api.get('/auth/me').then(setUsuario).catch(() => localStorage.removeItem('token')).finally(() => setCargando(false)); }
    else setCargando(false);
  }, []);

  const login = async (email, password) => {
    const datos = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', datos.token);
    setUsuario(datos.usuario);
    return datos;
  };

  const logout = () => { localStorage.removeItem('token'); setUsuario(null); };

  const register = async (email, password, nombre) => {
    const datos = await api.post('/auth/register', { email, password, nombre });
    localStorage.setItem('token', datos.token);
    setUsuario(datos.usuario);
    return datos;
  };

  return <AuthContext.Provider value={{ usuario, cargando, login, logout, register }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
