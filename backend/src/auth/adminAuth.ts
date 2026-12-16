import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getDbPool } from '../db/pool.ts';

export type AdminAuthMode = 'env' | 'claimed' | 'unclaimed';

export interface AdminAuthStatus {
  mode: AdminAuthMode;
  requiresSetup: boolean;
  storage: 'postgresql' | 'memory';
}

interface AdminTokenPayload {
  sub: 'admin';
  iat: number;
  exp: number;
}

const ADMIN_PASSCODE_KEY = 'admin_passcode_hash';
const TOKEN_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const AUTH_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_AUTH_ATTEMPTS = 10;

const RUNTIME_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

let memoryClaimedHash: string | null = null;
let ensuredSettingsTable = false;

const authRateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function getSessionSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : RUNTIME_SESSION_SECRET;
}

function getEnvPasscode(): string | null {
  const value = process.env.ADMIN_PASSCODE?.trim();
  return value && value.length > 0 ? value : null;
}

function constantTimeStringMatch(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }

  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }

  try {
    const expected = Buffer.from(expectedHex, 'hex');
    const actual = crypto.scryptSync(passcode, salt, expected.length);
    if (actual.length !== expected.length) {
      return false;
    }
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

async function ensureAdminSettingsTable(): Promise<void> {
  const pool = getDbPool();
  if (!pool || ensuredSettingsTable) {
    return;
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  ensuredSettingsTable = true;
}

async function readClaimedPasscodeHash(): Promise<string | null> {
  const pool = getDbPool();
  if (!pool) {
    return memoryClaimedHash;
  }

  try {
    const result = await pool.query<{ value: string }>(
      `SELECT value FROM admin_settings WHERE key = $1 LIMIT 1`,
      [ADMIN_PASSCODE_KEY],
    );
    ensuredSettingsTable = true;
    return result.rows[0]?.value ?? null;
  } catch (err) {
    const pgErr = err as { code?: string; message?: string };
    if (pgErr.code === '42P01') {
      return memoryClaimedHash;
    }
    console.error('PostgreSQL readClaimedPasscodeHash error:', pgErr.code, pgErr.message);
    return memoryClaimedHash;
  }
}

export async function getAdminAuthStatus(): Promise<AdminAuthStatus> {
  const pool = getDbPool();
  const storage: AdminAuthStatus['storage'] = pool ? 'postgresql' : 'memory';

  if (getEnvPasscode()) {
    return {
      mode: 'env',
      requiresSetup: false,
      storage,
    };
  }

  const claimedHash = await readClaimedPasscodeHash();
  if (claimedHash) {
    return {
      mode: 'claimed',
      requiresSetup: false,
      storage,
    };
  }

  return {
    mode: 'unclaimed',
    requiresSetup: true,
    storage,
  };
}

export async function claimInitialAdminPasscode(passcode: string): Promise<{
  ok: boolean;
  error?: string;
  statusCode?: number;
}> {
  if (getEnvPasscode()) {
    return {
      ok: false,
      statusCode: 403,
      error: 'Akses admin sudah dikonfigurasi melalui variabel lingkungan server.',
    };
  }

  const trimmed = passcode.trim();
  if (trimmed.length < 8 || trimmed.length > 128) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Kata sandi admin minimal 8 karakter dan maksimal 128 karakter.',
    };
  }

  const hashed = hashPasscode(trimmed);
  const pool = getDbPool();

  if (pool) {
    const insertSql = `INSERT INTO admin_settings (key, value, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (key) DO NOTHING
       RETURNING key`;

    try {
      let result;
      try {
        result = await pool.query<{ key: string }>(insertSql, [ADMIN_PASSCODE_KEY, hashed]);
        ensuredSettingsTable = true;
      } catch (err) {
        const pgErr = err as { code?: string };
        if (pgErr.code === '42P01') {
          await ensureAdminSettingsTable();
          result = await pool.query<{ key: string }>(insertSql, [ADMIN_PASSCODE_KEY, hashed]);
        } else {
          throw err;
        }
      }

      if (result.rows.length === 0) {
        return {
          ok: false,
          statusCode: 409,
          error: 'Kata sandi admin sudah pernah ditetapkan sebelumnya.',
        };
      }

      return { ok: true };
    } catch (err) {
      const pgErr = err as { code?: string; message?: string };
      console.error('PostgreSQL claimInitialAdminPasscode error:', pgErr.code, pgErr.message);

      if (pgErr.code === '42501' || pgErr.code === '42P01') {
        return {
          ok: false,
          statusCode: 500,
          error:
            'Tabel admin_settings belum tersedia atau user PostgreSQL tidak memiliki izin CREATE. Buat tabel admin_settings di phpPgAdmin atau atur variabel ADMIN_PASSCODE di cPanel.',
        };
      }

      return {
        ok: false,
        statusCode: 500,
        error:
          'Database PostgreSQL tidak dapat menyimpan kata sandi admin. Periksa DATABASE_URL atau atur ADMIN_PASSCODE di cPanel.',
      };
    }
  }

  if (memoryClaimedHash) {
    return {
      ok: false,
      statusCode: 409,
      error: 'Kata sandi admin sudah pernah ditetapkan sebelumnya.',
    };
  }

  memoryClaimedHash = hashed;
  return { ok: true };
}

export async function authenticateAdminPasscode(passcode: string): Promise<boolean> {
  const candidate = passcode.trim();
  if (!candidate) {
    return false;
  }

  const envPasscode = getEnvPasscode();
  if (envPasscode) {
    return constantTimeStringMatch(candidate, envPasscode);
  }

  const claimedHash = await readClaimedPasscodeHash();
  if (!claimedHash) {
    return false;
  }

  return verifyPasscodeHash(candidate, claimedHash);
}

function signTokenPayload(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
}

export function createAdminSessionToken(): { token: string; expiresAt: string } {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expSeconds = nowSeconds + TOKEN_TTL_SECONDS;
  const payload: AdminTokenPayload = {
    sub: 'admin',
    iat: nowSeconds,
    exp: expSeconds,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signTokenPayload(encodedPayload);

  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(expSeconds * 1000).toISOString(),
  };
}

export function verifyAdminSessionToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, receivedSignature] = parts;
  if (!encodedPayload || !receivedSignature) {
    return null;
  }

  const expectedSignature = signTokenPayload(encodedPayload);
  const receivedBuffer = Buffer.from(receivedSignature, 'utf8');
  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

  if (
    receivedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as Partial<AdminTokenPayload>;

    if (
      parsed.sub !== 'admin' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.iat !== 'number'
    ) {
      return null;
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (parsed.exp <= nowSeconds) {
      return null;
    }

    return parsed as AdminTokenPayload;
  } catch {
    return null;
  }
}

export function checkAdminAuthRateLimit(req: Request): boolean {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = authRateLimitBuckets.get(clientIp);

  if (!bucket || now > bucket.resetAt) {
    authRateLimitBuckets.set(clientIp, { count: 1, resetAt: now + AUTH_WINDOW_MS });
    return true;
  }

  if (bucket.count >= MAX_AUTH_ATTEMPTS) {
    return false;
  }

  bucket.count += 1;
  return true;
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      status: 'error',
      message: 'Autentikasi admin diperlukan.',
    });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const verified = verifyAdminSessionToken(token);
  if (!verified) {
    res.status(401).json({
      status: 'error',
      message: 'Sesi admin tidak valid atau telah kedaluwarsa. Silakan masuk kembali.',
    });
    return;
  }

  next();
}
