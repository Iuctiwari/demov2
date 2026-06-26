// lib/api.js
import { getApiBaseUrl } from './runtime-url';

function getBase() {
  return getApiBaseUrl();
}

async function request(endpoint, options = {}) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const { headers, ...requestOptions } = options;

  const res = await fetch(`${getBase()}${path}`, {
    cache: 'no-store',
    ...requestOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'API Error');
  }

  return data;
}

const API = {
  get BASE() {
    return getBase();
  },

  get: async (url) => request(url),

  post: async (url, body) =>
    request(url, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: async (url, body) =>
    request(url, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  delete: async (url) =>
    request(url, {
      method: 'DELETE',
    }),
};

export default API;
