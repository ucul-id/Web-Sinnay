import cors from 'cors';
import express, { type NextFunction, type Request, type Response, Router } from 'express';
import { createCorsOptions } from './config/cors.ts';
import { getSiteSettings } from './db/siteSettingsRepository.ts';
import { adminRouter } from './routes/adminRoutes.ts';
import { eventsRouter } from './routes/eventsRoutes.ts';
import { inquiriesRouter } from './routes/inquiriesRoutes.ts';

/**
 * Modular Express API Router mounted at /api.
 * Can be attached to the full-stack server or run as a standalone backend service.
 */
export function createApiRouter(): Router {
  const api = Router();

  api.use(cors(createCorsOptions()));
  api.use(express.json({ limit: '256kb' }));

  api.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  api.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'sinnay-event-creation-api',
      timestamp: new Date().toISOString(),
    });
  });

  api.get('/site-settings', async (_req, res) => {
    try {
      const settings = await getSiteSettings();
      res.status(200).json({
        status: 'success',
        data: settings,
      });
    } catch (err) {
      console.error('Public site-settings error:', (err as Error).message);
      res.status(500).json({
        status: 'error',
        message: 'Gagal memuat konfigurasi situs.',
      });
    }
  });

  api.use('/events', eventsRouter);
  api.use('/inquiries', inquiriesRouter);
  api.use('/admin', adminRouter);

  api.use((_req, res) => {
    res.status(404).json({
      status: 'error',
      message: 'Endpoint API tidak ditemukan.',
    });
  });

  api.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err.message.includes('CORS')) {
      res.status(403).json({
        status: 'error',
        message: 'Akses lintas domain tidak diizinkan.',
      });
      return;
    }

    res.status(400).json({
      status: 'error',
      message: 'Permintaan tidak dapat diproses.',
    });
  });

  return api;
}

/**
 * Creates a standalone Express application strictly for the backend REST API.
 */
export function createStandaloneApiApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use('/api', createApiRouter());
  return app;
}
