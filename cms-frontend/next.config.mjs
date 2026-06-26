import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
function getApiOrigin() {
  const configured =
    process.env.API_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL;

  if (configured) {
    return String(configured).trim().replace(/\/+$/, '').replace(/\/api\/?$/, '');
  }

  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:5000';
  }

  return '';
}

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig = {
  turbopack: {
    root: projectRoot,
  },
  async rewrites() {
    const apiOrigin = getApiOrigin();
    const rewrites = [];

    if (apiOrigin) {
      rewrites.push(
        {
          source: '/api/:path*',
          destination: `${apiOrigin}/api/:path*`,
        },
        {
          source: '/uploads/:path*',
          destination: `${apiOrigin}/uploads/:path*`,
        }
      );
    }

    return rewrites;
  },
};

export default nextConfig;
