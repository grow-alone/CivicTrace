/**
 * Client for the CivicTrace auth backend (server/).
 *
 * Base URL: VITE_API_URL when set, otherwise the Vite dev proxy path `/api`.
 * The session lives in an HttpOnly cookie, so no token is stored in localStorage.
 */

export const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export class AuthApiError extends Error {
  constructor(message, { status = 0, code = 'request_failed', details = null } = {}) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  get fieldErrors() {
    return this.details?.fields || null;
  }
}

let csrfToken = null;

export function setCsrfToken(token) {
  csrfToken = token || null;
}

export function getCsrfToken() {
  return csrfToken;
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new AuthApiError(
      'Server autentikasi tidak dapat dihubungi. Pastikan backend berjalan (npm run server).',
      { code: 'network_error' },
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const error = payload?.error || {};
    throw new AuthApiError(error.message || 'Terjadi kesalahan. Silakan coba lagi.', {
      status: response.status,
      code: error.code || 'request_failed',
      details: error.details || null,
    });
  }

  return payload || {};
}

export const authApi = {
  getConfig: () => request('/auth/config'),

  login: ({ identifier, password }) =>
    request('/auth/login', {
      method: 'POST',
      body: {
        email_or_username: identifier,
        password,
      },
    }),

  register: ({ name, email, password }) =>
    request('/auth/register', {
      method: 'POST',
      body: {
        name,
        email,
        password,
      },
    }),

  me: () => request('/auth/me'),

  logout: () => request('/auth/logout', { method: 'POST' }),

  forgotPassword: ({ identifier }) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: { email_or_username: identifier },
    }),

  resetPassword: ({ token, password }) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: { token, password },
    }),

  googleLoginUrl: () => `${API_BASE}/auth/google`,
};

export function normalizeUserFromApi(user) {
  if (!user) return null;
  return {
    name: user.name || user.email || 'Pengguna CivicTrace',
    identifier: user.email || user.username || '',
    email: user.email || '',
    username: user.username || '',
    provider: user.provider || 'credentials',
    role: user.role === 'admin' ? 'admin' : 'user',
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
    signedInAt: new Date().toISOString(),
  };
}
