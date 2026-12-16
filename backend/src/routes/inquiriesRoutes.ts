import { Router, type Request } from 'express';
import { createInquiryRecord } from '../db/inquiriesRepository.ts';
import { validateInquiryPayload } from '../validators/inquiryValidator.ts';

// Lightweight per-IP rate limiter (max 8 submissions per 10 minutes)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(req: Request): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);

  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }

  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

export const inquiriesRouter = Router();

/**
 * POST /api/inquiries
 * Validates client brief, persists to PostgreSQL when configured, and returns a safe confirmation receipt.
 */
inquiriesRouter.post('/', async (req, res, next) => {
  try {
    if (isRateLimited(req)) {
      res.status(429).json({
        status: 'error',
        message:
          'Terlalu banyak permintaan dalam waktu singkat. Silakan coba kembali beberapa menit lagi.',
      });
      return;
    }

    const result = validateInquiryPayload(req.body);
    if (!result.valid || !result.data) {
      res.status(400).json({
        status: 'validation_error',
        message: 'Mohon periksa kembali data formulir yang Anda kirimkan.',
        errors: result.errors,
      });
      return;
    }

    const record = await createInquiryRecord(result.data);

    res.status(201).json({
      status: 'success',
      message:
        'Brief proyek Anda telah kami terima. Tim Event Organizer Sinnay Event Creation akan menghubungi Anda dalam 1×24 jam kerja.',
      data: {
        referenceId: record.referenceId,
        receivedAt: record.receivedAt,
        company: record.company,
        eventType: record.eventType,
      },
    });
  } catch (err) {
    next(err);
  }
});
