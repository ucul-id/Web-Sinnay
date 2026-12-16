import type { CorsOptions } from 'cors';

const DEFAULT_DEV_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
];

function parseAllowedOrigins(): Set<string> {
  const configured = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const origins = new Set<string>([...DEFAULT_DEV_ORIGINS, ...configured]);

  if (process.env.APP_URL) {
    try {
      const normalized = new URL(process.env.APP_URL).origin;
      origins.add(normalized);
    } catch {
      // Ignore malformed APP_URL values
    }
  }

  return origins;
}

export function createCorsOptions(): CorsOptions {
  const allowedOrigins = parseAllowedOrigins();

  return {
    origin(requestOrigin, callback) {
      // Allow same-origin requests and server-to-server calls without an Origin header
      if (!requestOrigin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.has(requestOrigin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origin tidak diizinkan oleh kebijakan CORS.'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'X-Requested-With'],
    maxAge: 600,
  };
}
