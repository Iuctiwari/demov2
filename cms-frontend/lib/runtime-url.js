const DEFAULT_PUBLIC_API_URL = '';

function normalizeApiBase(url) {
  const cleaned = String(url || '').trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

function isLocalHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '::1';
}

function isIpAddress(hostname) {
  const h = String(hostname || '').trim();
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(h);
}

function adaptConfiguredApiUrlForCurrentHost(configuredUrl) {
  const normalized = normalizeApiBase(configuredUrl);
  if (!normalized) return '';
  if (typeof window === 'undefined') return normalized;

  try {
    const current = window.location;
    const parsed = new URL(normalized);
    const configHostIsLocal = isLocalHost(parsed.hostname);
    const currentHostIsLocal = isLocalHost(current.hostname);

    const shouldAdaptHost =
      parsed.hostname !== current.hostname &&
      configHostIsLocal &&
      !currentHostIsLocal;

    if (shouldAdaptHost) {
      parsed.hostname = current.hostname;
      if (current.protocol) parsed.protocol = current.protocol;
      return normalizeApiBase(parsed.toString());
    }

    return normalized;
  } catch (_) {
    return normalized;
  }
}

function shouldUseBrowserProxy(configuredUrl) {
  if (typeof window === 'undefined') return false;

  try {
    const parsed = new URL(normalizeApiBase(configuredUrl), window.location.origin);
    return window.location.protocol === 'https:' && parsed.protocol === 'http:';
  } catch (_) {
    return false;
  }
}

function getConfiguredApiBase() {
  const configured =
    process.env.API_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    DEFAULT_PUBLIC_API_URL;
  if (!configured) return '';
  if (shouldUseBrowserProxy(configured)) return '/api';
  return adaptConfiguredApiUrlForCurrentHost(configured);
}

function getBrowserDefaults() {
  if (typeof window === 'undefined') {
    return {
      origin: '',
      hostname: 'localhost',
      port: '',
      protocol: 'http:'
    };
  }

  const { origin, hostname, port, protocol } = window.location;
  return { origin, hostname, port, protocol };
}

function getImplicitApiBase() {
  const { origin, hostname, port, protocol } = getBrowserDefaults();

  if (typeof window === 'undefined') {
    return normalizeApiBase(
      process.env.API_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'http://localhost:5000/api'
    );
  }

  if (port === '5000') return `${origin}/api`;
  if (isLocalHost(hostname) && (port === '3000' || port === '3001')) {
    return `${protocol}//${hostname}:5000/api`;
  }

  // Standard web ports usually mean reverse proxy / domain routing.
  if (!port || port === '80' || port === '443') return `${origin}/api`;

  // In production deployments on port 3000/3001, assume same-origin API.
  if (port === '3000' || port === '3001') return `${origin}/api`;

  // Local development on custom ports can still use a backend on 5000.
  if (isLocalHost(hostname)) return `${protocol}//${hostname}:5000/api`;

  return `${origin}/api`;
}

function getMediaOrigin() {
  const configuredApiBase = getConfiguredApiBase();
  if (configuredApiBase) {
    return configuredApiBase.replace(/\/api\/?$/, '');
  }

  return getImplicitApiBase().replace(/\/api\/?$/, '');
}

function normalizeUploadsPath(value) {
  return String(value || '')
    .replace(/^\.?\//, '/')
    .replace(/^\/?public\/uploads\//i, '/uploads/')
    .replace(/^\/?api\/uploads\//i, '/uploads/')
    .replace(/^\/?uploads\//i, '/uploads/');
}

function isUploadsPath(value) {
  return /^\/(?:api\/)?uploads\//i.test(String(value || '').replace(/^\.?\//, '/'));
}

function looksLikeBareMediaFilename(value) {
  const raw = String(value || '').trim();
  if (!raw) return false;
  if (raw.includes('/') || raw.includes('\\')) return false;
  return /\.(?:png|jpe?g|webp|gif|svg|avif|bmp|ico)$/i.test(raw);
}

export function getApiBaseUrl() {
  if (typeof window === 'undefined' && process.env.API_INTERNAL_URL) {
    return normalizeApiBase(process.env.API_INTERNAL_URL);
  }

  // Use local /api proxy for browser requests to avoid CORS issues
  if (typeof window !== 'undefined') {
    return '/api';
  }

  const configuredApiBase = getConfiguredApiBase();
  if (configuredApiBase) return configuredApiBase;

  return getImplicitApiBase();
}

export function getApiOrigin() {
  return getApiBaseUrl().replace(/\/api\/?$/, '');
}

export function toAbsoluteMediaUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^(data|blob):/i.test(raw)) return raw;

  if (/^(http?:)?\/\//i.test(raw)) {
    if (typeof window === 'undefined') {
      try {
        const parsed = new URL(raw);
        if (isUploadsPath(parsed.pathname)) {
          const normalized = normalizeUploadsPath(parsed.pathname);
          return `${getMediaOrigin()}${normalized.startsWith('/') ? normalized : `/${normalized}`}`;
        }
      } catch (_) {}
      return raw;
    }

    try {
      const parsed = new URL(raw, window.location.origin);
      const isLocalSavedUrl = isLocalHost(parsed.hostname);
      const sameHostFrontendPort =
        parsed.hostname === window.location.hostname &&
        (!parsed.port || parsed.port === '3000' || parsed.port === '3001');
      const oldIpHostLikelyToMigrate =
        isIpAddress(parsed.hostname) &&
        parsed.hostname !== window.location.hostname &&
        (!parsed.port || parsed.port === '3000' || parsed.port === '3001' || parsed.port === '5000');

      if (isUploadsPath(parsed.pathname) && (isLocalSavedUrl || sameHostFrontendPort || oldIpHostLikelyToMigrate)) {
        const normalized = normalizeUploadsPath(parsed.pathname);
        return `${getMediaOrigin()}${normalized.startsWith('/') ? normalized : `/${normalized}`}`;
      }
    } catch (_) {}

    return raw;
  }

  if (isUploadsPath(raw)) {
    const uploadsNormalized = normalizeUploadsPath(raw);
    const normalized = uploadsNormalized.startsWith('/') ? uploadsNormalized : `/${uploadsNormalized}`;
    return `${getMediaOrigin()}${normalized}`;
  }

  if (looksLikeBareMediaFilename(raw)) {
    return `${getMediaOrigin()}/uploads/${encodeURIComponent(raw)}`;
  }

  return raw.startsWith('/') ? raw : `/${raw}`;
}
