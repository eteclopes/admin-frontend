import { getAccessToken, setAccessToken } from './tokenStore';

const DEFAULT_API_URL = 'http://localhost:3333/api';
if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  throw new Error('VITE_API_URL é obrigatória no build de produção.');
}

function normalizeApiBaseURL(rawURL) {
  const normalized = String(rawURL || DEFAULT_API_URL).trim().replace(/\/+$/, '');
  return /\/api$/i.test(normalized) ? normalized : `${normalized}/api`;
}

const baseURL = normalizeApiBaseURL(import.meta.env.VITE_API_URL);
let refreshPromise = null;

async function withCrossTabRefreshLock(task) {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request('financehub-admin-refresh', { mode: 'exclusive' }, task);
  }
  return task();
}

function buildURL(path, params) {
  const url = new URL(`${baseURL}${path.startsWith('/') ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function parseResponse(response) {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return { message: text }; }
}

function requestError(response, data) {
  const error = new Error(data?.error?.message || data?.message || `HTTP ${response.status}`);
  error.response = { status: response.status, data };
  return error;
}

async function rawRequest(method, path, options = {}, retry = true) {
  const authRoute = path.includes('/admin-auth/');
  if (!authRoute && refreshPromise) {
    try { await refreshPromise; } catch { /* response below will handle auth */ }
  }

  const headers = {
    Accept: 'application/json',
    'Accept-Language': 'pt-BR',
    'X-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo',
    'X-Currency': 'BRL',
    ...(options.headers || {}),
  };
  const token = getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(buildURL(path, options.params), {
      method,
      headers,
      credentials: 'include',
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch (networkError) {
    const error = new Error('Não foi possível conectar ao servidor.');
    error.cause = networkError;
    throw error;
  }

  const data = await parseResponse(response);
  if (response.status === 401 && retry && !authRoute) {
    try {
      await refreshAccessToken();
      return rawRequest(method, path, options, false);
    } catch (refreshError) {
      setAccessToken(null);
      window.dispatchEvent(new CustomEvent('admin:session-expired'));
      throw refreshError;
    }
  }
  if (response.status === 403 && data?.error?.code === 'ADMIN_REQUIRED') {
    setAccessToken(null);
    window.dispatchEvent(new CustomEvent('admin:session-expired'));
  }
  if (!response.ok) throw requestError(response, data);
  return { data, status: response.status };
}

export const api = {
  get: (path, options) => rawRequest('GET', path, options),
  post: (path, body, options = {}) => rawRequest('POST', path, { ...options, body }),
  patch: (path, body, options = {}) => rawRequest('PATCH', path, { ...options, body }),
  delete: (path, options = {}) => rawRequest('DELETE', path, options),
};

export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = withCrossTabRefreshLock(() => rawRequest('POST', '/admin-auth/refresh', {}, false)
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        return data.accessToken;
      }))
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export function errorMessage(error, fallback = 'Não foi possível concluir a operação.') {
  return error?.response?.data?.error?.message || error?.message || fallback;
}
