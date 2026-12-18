/**
 * Centralized HTTP Client for calling the Laravel Backend REST API.
 * Local dev uses Vite proxy ('/api/v1' -> 'http://127.0.0.1:8000/api/v1').
 * Production hosting sets VITE_API_BASE_URL (e.g. 'https://api.stepupshoes.com/api/v1').
 */

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');
export const AUTH_TOKEN_KEY = 'stepup_auth_token';
export const AUTH_USER_KEY = 'stepup_auth_user';

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body = null,
    params = null,
    headers = {},
    auth = true,
  } = options;

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}${params ? buildQueryString(params) : ''}`;

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== null && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getAuthToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== null ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        success: false,
        status: response.status,
        message: 'មិនអាចភ្ជាប់ទៅ Backend API Server បានទេ (សូមដំណើរការ Backend ជាមុនសិន)',
        networkError: true,
      };
    }

    const payload = await response.json().catch(() => ({}));

    if (response.status === 401 && auth) {
      setAuthToken('');
      try {
        localStorage.removeItem(AUTH_USER_KEY);
      } catch {
        // ignore
      }
    }

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: payload?.message || `Request failed with status ${response.status}`,
        errors: payload?.errors || null,
        data: payload?.data ?? null,
      };
    }

    return payload;
  } catch (error) {
    return {
      success: false,
      status: 0,
      message: error?.message || 'មិនអាចភ្ជាប់ទៅកាន់ Backend Server បានទេ (Network error)',
      networkError: true,
    };
  }
}

export const httpClient = {
  get: (path, params = null, options = {}) => apiRequest(path, { ...options, method: 'GET', params }),
  post: (path, body = null, options = {}) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body = null, options = {}) => apiRequest(path, { ...options, method: 'PUT', body }),
  delete: (path, options = {}) => apiRequest(path, { ...options, method: 'DELETE' }),
};
