import {
  httpClient,
  getAuthToken,
  setAuthToken,
  AUTH_USER_KEY,
} from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

const authListeners = new Set();
let googleScriptPromise = null;

const ADMIN_EMAIL_SET = new Set(
  String(import.meta.env.VITE_ADMIN_EMAILS || 'admin@stepupshoes.com,chhoyyeanseou5@gmail.com')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

const SETUP_ACCOUNTS = {
  customer: {
    id: 'usr-customer',
    name: 'Demo Customer',
    displayName: 'Demo Customer',
    email: 'customer@stepupshoes.com',
    password: 'customer123',
    role: 'customer',
    isAdmin: false,
  },
  admin: {
    id: 'usr-admin',
    name: 'Admin StepUp',
    displayName: 'Admin StepUp',
    email: 'admin@stepupshoes.com',
    password: 'admin123456',
    role: 'admin',
    isAdmin: true,
  },
};

function createLocalSession(user) {
  const token = `local-${user.role || 'customer'}-${Date.now()}`;
  setAuthToken(token);
  persistUser(user);
  return { success: true, user, token, offlineFallback: true };
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistUser(user) {
  try {
    if (user) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  } catch {
    // ignore storage errors
  }
  authListeners.forEach((cb) => {
    try {
      cb(user);
    } catch {
      // ignore listener errors
    }
  });
}

function formatApiError(res, fallback) {
  if (Array.isArray(res?.errors) && res.errors.length > 0) {
    const first = res.errors[0];
    if (first?.message) return first.message;
  }
  return res?.message || fallback;
}

function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In is only available in browser'));
  }
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (!googleScriptPromise) {
    googleScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In script')), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Google Sign-In script'));
      document.head.appendChild(script);
    });
  }
  return googleScriptPromise;
}

export async function loginWithEmail(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  const res = await httpClient.post(
    ENDPOINTS.AUTH_LOGIN,
    { email: cleanEmail, password },
    { auth: false }
  );

  if (res.success && res.data?.token && res.data?.user) {
    setAuthToken(res.data.token);
    persistUser(res.data.user);
    return { success: true, user: res.data.user, token: res.data.token };
  }

  if (res.networkError) {
    const matched = Object.values(SETUP_ACCOUNTS).find(
      (acc) => acc.email === cleanEmail && acc.password === password
    );
    if (matched) {
      const { password: _pw, ...safeUser } = matched;
      return createLocalSession(safeUser);
    }
  }

  return {
    success: false,
    message: formatApiError(res, 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ (Invalid email or password)'),
  };
}

export async function quickLogin(role = 'customer') {
  const account = role === 'admin' ? SETUP_ACCOUNTS.admin : SETUP_ACCOUNTS.customer;
  return loginWithEmail(account.email, account.password);
}

export async function registerWithEmail(email, password, displayName = '') {
  const name = displayName.trim() || email.split('@')[0] || 'Customer';
  const res = await httpClient.post(
    ENDPOINTS.AUTH_REGISTER,
    { name, email: email.trim(), password },
    { auth: false }
  );

  if (res.success && res.data?.token && res.data?.user) {
    setAuthToken(res.data.token);
    persistUser(res.data.user);
    return { success: true, user: res.data.user, token: res.data.token };
  }

  return {
    success: false,
    message: formatApiError(res, 'ការចុះឈ្មោះមិនបានជោគជ័យ (Registration failed)'),
    errors: res?.errors || null,
  };
}

export async function loginWithGoogle() {
  const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) {
    return {
      success: false,
      message: 'សូមបន្ថែម VITE_GOOGLE_CLIENT_ID ក្នុង frontend/.env ដើម្បីប្រើ Google Sign-In ពិតប្រាកដ',
    };
  }

  try {
    await loadGoogleIdentityScript();

    const tokenResp = await new Promise((resolve, reject) => {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: (response) => {
          if (response?.error) {
            reject(new Error(response.error_description || response.error));
          } else if (response?.access_token) {
            resolve(response);
          } else {
            reject(new Error('Google Sign-In cancelled'));
          }
        },
        error_callback: (err) => {
          reject(new Error(err?.message || 'Google popup closed'));
        },
      });
      tokenClient.requestAccessToken({ prompt: 'select_account' });
    });

    const res = await httpClient.post(
      ENDPOINTS.AUTH_GOOGLE,
      { accessToken: tokenResp.access_token },
      { auth: false }
    );

    if (res.success && res.data?.token && res.data?.user) {
      setAuthToken(res.data.token);
      persistUser(res.data.user);
      return { success: true, user: res.data.user, token: res.data.token };
    }

    if (res.networkError) {
      const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${tokenResp.access_token}` },
      });
      if (profileRes.ok) {
        const profile = await profileRes.json();
        const email = String(profile.email || '').trim().toLowerCase();
        if (email) {
          const isAdmin = ADMIN_EMAIL_SET.has(email);
          return createLocalSession({
            id: `google-${profile.sub || Date.now()}`,
            name: profile.name || email.split('@')[0],
            displayName: profile.name || email.split('@')[0],
            email,
            photoURL: profile.picture || '',
            role: isAdmin ? 'admin' : 'customer',
            isAdmin,
          });
        }
      }
    }

    return {
      success: false,
      message: formatApiError(res, 'មិនអាចចូលគណនីតាម Google បានទេ'),
    };
  } catch (err) {
    return {
      success: false,
      message: err?.message || 'មិនអាចភ្ជាប់ Google Sign-In បានទេ',
    };
  }
}

export async function fetchCurrentUser() {
  const token = getAuthToken();
  if (!token) return null;
  if (token.startsWith('local-')) {
    return readStoredUser();
  }
  const res = await httpClient.get(ENDPOINTS.AUTH_ME);
  if (res.success && res.data?.user) {
    persistUser(res.data.user);
    return res.data.user;
  }
  if (res.status === 401) {
    setAuthToken('');
    persistUser(null);
  }
  return null;
}

export async function logoutUser() {
  try {
    if (getAuthToken()) {
      await httpClient.post(ENDPOINTS.AUTH_LOGOUT);
    }
  } finally {
    setAuthToken('');
    persistUser(null);
  }
  return { success: true };
}

export function subscribeToAuth(callback) {
  authListeners.add(callback);

  const cachedUser = readStoredUser();
  callback(cachedUser);

  if (getAuthToken()) {
    fetchCurrentUser();
  }

  return () => {
    authListeners.delete(callback);
  };
}
