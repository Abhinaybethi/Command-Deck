import axios from 'axios';

// In dev, the React dev server proxies `/api/*` to http://localhost:5000 (see
// `frontend/package.json` `proxy`). In production, set REACT_APP_API_URL.
const baseURL = process.env.REACT_APP_API_URL || '';

/**
 * Create a configured axios instance that automatically attaches the auth
 * token from localStorage (if any) on every request.
 */
export function authedClient(token) {
  const client = axios.create({ baseURL });
  client.interceptors.request.use((config) => {
    const t = token || localStorage.getItem('token');
    if (t) {
      config.headers = config.headers || {};
      config.headers['x-auth-token'] = t;
    }
    return config;
  });
  return client;
}

/**
 * Pull the first readable error message from an axios error, falling back to
 * the raw error message.
 */
export function extractErrorMessage(err, fallback = 'Something went wrong') {
  if (!err) return fallback;
  const data = err.response && err.response.data;
  if (data) {
    if (Array.isArray(data.errors) && data.errors[0] && data.errors[0].msg) {
      return data.errors[0].msg;
    }
    if (typeof data.msg === 'string') return data.msg;
  }
  if (typeof err.message === 'string') return err.message;
  return fallback;
}
