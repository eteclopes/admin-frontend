import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, errorMessage, refreshAccessToken } from '../lib/api';
import { setAccessToken } from '../lib/tokenStore';

const AuthContext = createContext(null);
const SESSION_KEY = 'financehub_admin_session';

function remember(active) {
  try {
    if (active) localStorage.setItem(SESSION_KEY, '1');
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* optional hint only */ }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const clearSession = useCallback(() => {
    setAccessToken(null);
    remember(false);
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const bootstrap = useCallback(async () => {
    setStatus('loading');
    try {
      await refreshAccessToken();
      const { data } = await api.get('/admin-auth/me');
      if (data.user?.role !== 'admin') throw new Error('ADMIN_REQUIRED');
      remember(true);
      setUser(data.user);
      setStatus('authenticated');
    } catch {
      clearSession();
    }
  }, [clearSession]);

  useEffect(() => { bootstrap(); }, [bootstrap]);
  useEffect(() => {
    const handler = () => clearSession();
    window.addEventListener('admin:session-expired', handler);
    return () => window.removeEventListener('admin:session-expired', handler);
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    setStatus('loading');
    setError('');
    try {
      const { data } = await api.post('/admin-auth/login', { email, password });
      if (data.user?.role !== 'admin') {
        await api.post('/admin-auth/logout').catch(() => {});
        throw new Error('ADMIN_REQUIRED');
      }
      setAccessToken(data.accessToken);
      remember(true);
      setUser(data.user);
      setStatus('authenticated');
      return true;
    } catch (requestError) {
      clearSession();
      setError(requestError?.message === 'ADMIN_REQUIRED'
        ? 'Esta conta não possui permissão administrativa.'
        : errorMessage(requestError, 'E-mail ou senha inválidos.'));
      return false;
    }
  }, [clearSession]);

  const logout = useCallback(async () => {
    try { await api.post('/admin-auth/logout'); } catch { /* clear locally anyway */ }
    clearSession();
  }, [clearSession]);

  const value = useMemo(() => ({ user, status, error, login, logout }), [user, status, error, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
