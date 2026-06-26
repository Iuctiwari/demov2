import axios from 'axios';

function getDefaultApiUrl() {
  if (typeof window !== 'undefined') {
    const { hostname, origin, port } = window.location;
    const hasExplicitPort = !!port;
    const isLikelyDevPort = port === '3000' || port === '3001';

    // In production (usually no explicit port), prefer same-origin /api (proxy-friendly).
    // In local/dev ports, keep direct backend on :5000.
    if (!hasExplicitPort || !isLikelyDevPort) {
      return `${origin}/api`;
    }

    return `${window.location.protocol}//${hostname}:5000/api`;
  }
  return 'http://localhost:5000/api';
}

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || getDefaultApiUrl();
const normalizedApiUrl = rawApiUrl.replace(/\/+$/, '');
const baseURL = normalizedApiUrl.endsWith('/api')
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api`;

if (
  typeof window !== 'undefined' &&
  process.env.NODE_ENV === 'production' &&
  !process.env.NEXT_PUBLIC_API_URL
) {
  // Helps catch wrong production setup when admin and backend run on different VPS/domains.
  console.warn('NEXT_PUBLIC_API_URL is not set. Falling back to inferred API URL:', baseURL);
}

const API = axios.create({
  baseURL,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default API;
