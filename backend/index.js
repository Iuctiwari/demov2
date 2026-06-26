const express = require('express');
const cors    = require('cors');
const path    = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();

// Middleware
function normalizeOrigin(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

function safeHostname(url) {
  try {
    return new URL(url).hostname;
  } catch (_) {
    return null;
  }
}

function splitCsv(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseBoolean(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on';
}

function buildFallbackOriginsFromHost(host) {
  const safeHost = String(host || '').trim();
  if (!safeHost) return [];
  return [
    `http://${safeHost}:3000`,
    `http://${safeHost}:3001`,
    `https://${safeHost}:3000`,
    `https://${safeHost}:3001`
  ];
}

function expandHttpHttpsVariants(origin) {
  const normalized = normalizeOrigin(origin);
  if (!normalized) return [];
  try {
    const parsed = new URL(normalized);
    const hostWithPort = parsed.host;
    return [`http://${hostWithPort}`, `https://${hostWithPort}`];
  } catch (_) {
    return [normalized];
  }
}

const configuredOrigins = [
  process.env.FRONTEND_URL,
  process.env.FRONTEND_URL_PROD,
  process.env.ADMIN_URL,
  process.env.ADMIN_URL_PROD,
  ...splitCsv(process.env.CORS_ALLOWED_ORIGINS),
  ...buildFallbackOriginsFromHost(process.env.SERVER_HOST),
  ...buildFallbackOriginsFromHost(process.env.DB_HOST),
  'http://localhost:3000',
  'http://localhost:3001',
  'https://localhost:3000',
  'https://localhost:3001'
].filter(Boolean);

const allowedOrigins = configuredOrigins
  .flatMap(expandHttpHttpsVariants)
  .map(normalizeOrigin)
  .filter(Boolean);

const uniqueAllowedOrigins = [...new Set(allowedOrigins)];
const allowAllOrigins =
  parseBoolean(process.env.CORS_ALLOW_ALL_ORIGINS) ||
  uniqueAllowedOrigins.includes('*');

const allowedHostnames = uniqueAllowedOrigins
  .map(safeHostname)
  .filter(Boolean);

console.log('✅ Allowed CORS origins:', uniqueAllowedOrigins);
console.log('✅ CORS allow all origins:', allowAllOrigins);

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like Postman)
    if (!origin) return callback(null, true);
    if (allowAllOrigins) return callback(null, true);

    const normalizedOrigin = normalizeOrigin(origin);
    const originHostname = safeHostname(normalizedOrigin);
    const isAllowed =
      uniqueAllowedOrigins.includes(normalizedOrigin) ||
      (originHostname && allowedHostnames.includes(originHostname));

    if (isAllowed) {
      return callback(null, true);
    } else {
      console.error("❌ CORS Blocked:", origin, 'Allowed:', uniqueAllowedOrigins);
      return callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Fallback: if a file is missing in backend/uploads, also try known frontend public/uploads locations.
// This helps when DB stores /uploads/* paths but files were deployed with frontend assets.
[
  path.join(__dirname, '../cms-frontend/public/uploads'),
  path.join(__dirname, '../frontend/public/uploads')
].forEach((uploadsDir) => {
  app.use('/uploads', express.static(uploadsDir));
});

// ✅ Safe route loader (IMPORTANT)
function loadRoute(routePath, routeName) {
  try {
    const route = require(routePath);

    if (typeof route !== 'function') {
      console.error(`❌ BROKEN ROUTE: ${routePath}`);
      return;
    }

    app.use(`/api/${routeName}`, route);
    console.log(`✅ Loaded route: ${routeName}`);

  } catch (err) {
    console.error(`❌ ERROR loading route ${routePath}:`, err.message);
  }
}

// Load routes
loadRoute('./routes/auth', 'auth');
loadRoute('./routes/products', 'products');
loadRoute('./routes/categories', 'categories');
loadRoute('./routes/blogs', 'blogs');
loadRoute('./routes/sliders', 'sliders');
loadRoute('./routes/services', 'services');
loadRoute('./routes/testimonials', 'testimonials');
loadRoute('./routes/gallery', 'gallery');
loadRoute('./routes/portfolio', 'portfolio');
loadRoute('./routes/inquiries', 'inquiries');
loadRoute('./routes/media', 'media');
loadRoute('./routes/menus', 'menus');
loadRoute('./routes/pages', 'pages');
loadRoute('./routes/settings', 'settings');

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Polyester CMS API is running!' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// Server start
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

server.on('error', (error) => {
  if (error?.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the existing backend process and restart.`);
    process.exit(1);
  }

  console.error('Server failed to start:', error?.message || error);
  process.exit(1);
});
