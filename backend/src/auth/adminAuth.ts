import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getDbPool } from '../db/pool.ts';
import {
  deleteRuntimeSetting,
  getRuntimeSetting,
  setRuntimeSetting,
} from '../db/runtimeStore.ts';

export type AdminAuthMode = 'env' | 'claimed' | 'unclaimed';

export interface AdminAuthStatus {
  mode: AdminAuthMode;
  requiresSetup: boolean;
  storage: 'postgresql' | 'file';
  hasCustomCredentials: boolean;
}

export interface AdminAccountInfo {
  username: string;
  mode: AdminAuthMode;
  envFallbackConfigured: boolean;
  updatedAt?: string;
}

interface StoredCredentialsPayload {
  username: string;
  passcodeHash: string;
  updatedAt: string;
}

interface AdminTokenPayload {
  sub: 'admin';
  username: string;
  iat: number;
  exp: number;
}

const ADMIN_PASSCODE_KEY = 'admin_passcode_hash';
const ADMIN_CREDENTIALS_KEY = 'admin_credentials_v2';
const DEFAULT_USERNAME = 'admin';
const TOKEN_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const AUTH_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_AUTH_ATTEMPTS = 10;

const RUNTIME_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

let memoryCredentials: StoredCredentialsPayload | null = null;
const authRateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function getSessionSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : RUNTIME_SESSION_SECRET;
}

function getEnvPasscode(): string | null {
  const value = process.env.ADMIN_PASSCODE?.trim();
  return value && value.length > 0 ? value : null;
}

function getEnvUsername(): string {
  const value = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  return value && /^[a-z0-9._-]{3,32}$/.test(value) ? value : DEFAULT_USERNAME;
}

function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9._-]{3,32}$/.test(username);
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

async function readSettingFromDb(key: string): Promise<string | null> {
  const pool = getDbPool();
  if (!pool) return null;

  try {
    const result = await pool.query<{ value: string }>(
      `SELECT value FROM admin_settings WHERE key = $1 LIMIT 1`,
      [key],
    );
    return result.rows[0]?.value ?? null;
  } catch (err) {
    const pgErr = err as { code?: string; message?: string };
    if (pgErr.code !== '42P01') {
      console.error(`PostgreSQL readSetting(${key}) error:`, pgErr.code, pgErr.message);
    }
    return null;
  }
}

async function upsertSettingToDb(key: string, value: string): Promise<boolean> {
  const pool = getDbPool();
  if (!pool) return false;

  const upsertSql = `INSERT INTO admin_settings (key, value, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;

  try {
    try {
      await pool.query(upsertSql, [key, value]);
      return true;
    } catch (err) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '42P01') {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS admin_settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
        await pool.query(upsertSql, [key, value]);
        return true;
      }
      throw err;
    }
  } catch (err) {
    console.error(`PostgreSQL upsertSetting(${key}) fallback to file:`, (err as Error).message);
    return false;
  }
}

async function deleteSettingFromDb(key: string): Promise<void> {
  const pool = getDbPool();
  if (!pool) return;

  try {
    await pool.query(`DELETE FROM admin_settings WHERE key = $1`, [key]);
  } catch (err) {
    const pgErr = err as { code?: string; message?: string };
    if (pgErr.code !== '42P01') {
      console.error(`PostgreSQL deleteSetting(${key}) error:`, pgErr.code, pgErr.message);
    }
  }
}

async function readStoredCredentials(): Promise<StoredCredentialsPayload | null> {
  // 1. Check PostgreSQL v2 credentials
  const dbV2 = await readSettingFromDb(ADMIN_CREDENTIALS_KEY);
  if (dbV2) {
    try {
      const parsed = JSON.parse(dbV2) as Partial<StoredCredentialsPayload>;
      if (parsed.username && parsed.passcodeHash) {
        memoryCredentials = {
          username: parsed.username,
          passcodeHash: parsed.passcodeHash,
          updatedAt: parsed.updatedAt ?? new Date().toISOString(),
        };
        return memoryCredentials;
      }
    } catch {
      // Ignore corrupted JSON
    }
  }

  // 2. Check legacy v1 hash in PostgreSQL
  const dbV1 = await readSettingFromDb(ADMIN_PASSCODE_KEY);
  if (dbV1) {
    return {
      username: getEnvUsername(),
      passcodeHash: dbV1,
      updatedAt: new Date().toISOString(),
    };
  }

  // 3. Check in-memory cache
  if (memoryCredentials) {
    return memoryCredentials;
  }

  // 4. Check local runtime store file fallback
  const fileV2 = getRuntimeSetting(ADMIN_CREDENTIALS_KEY);
  if (fileV2) {
    try {
      const parsed = JSON.parse(fileV2) as Partial<StoredCredentialsPayload>;
      if (parsed.username && parsed.passcodeHash) {
        memoryCredentials = {
          username: parsed.username,
          passcodeHash: parsed.passcodeHash,
          updatedAt: parsed.updatedAt ?? new Date().toISOString(),
        };
        return memoryCredentials;
      }
    } catch {
      // Ignore malformed store
    }
  }

  return null;
}

async function persistStoredCredentials(payload: StoredCredentialsPayload): Promise<void> {
  memoryCredentials = payload;
  const serialized = JSON.stringify(payload);
  setRuntimeSetting(ADMIN_CREDENTIALS_KEY, serialized);
  await upsertSettingToDb(ADMIN_CREDENTIALS_KEY, serialized);
}

export async function getAdminAuthStatus(): Promise<AdminAuthStatus> {
  const pool = getDbPool();
  const storage: AdminAuthStatus['storage'] = pool ? 'postgresql' : 'file';
  const stored = await readStoredCredentials();

  if (stored) {
    return {
      mode: 'claimed',
      requiresSetup: false,
      storage,
      hasCustomCredentials: true,
    };
  }

  if (getEnvPasscode()) {
    return {
      mode: 'env',
      requiresSetup: false,
      storage,
      hasCustomCredentials: false,
    };
  }

  return {
    mode: 'unclaimed',
    requiresSetup: true,
    storage,
    hasCustomCredentials: false,
  };
}

export async function getAdminAccountInfo(): Promise<AdminAccountInfo> {
  const stored = await readStoredCredentials();
  const envConfigured = Boolean(getEnvPasscode());

  if (stored) {
    return {
      username: stored.username,
      mode: 'claimed',
      envFallbackConfigured: envConfigured,
      updatedAt: stored.updatedAt,
    };
  }

  return {
    username: getEnvUsername(),
    mode: envConfigured ? 'env' : 'unclaimed',
    envFallbackConfigured: envConfigured,
  };
}

export async function claimInitialAdminPasscode(
  passcode: string,
  rawUsername = DEFAULT_USERNAME,
): Promise<{
  ok: boolean;
  username?: string;
  error?: string;
  statusCode?: number;
}> {
  const existing = await readStoredCredentials();
  if (existing || getEnvPasscode()) {
    return {
      ok: false,
      statusCode: 409,
      error: 'Akses admin sudah pernah dikonfigurasi sebelumnya.',
    };
  }

  const username = normalizeUsername(rawUsername || DEFAULT_USERNAME);
  if (!isValidUsername(username)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Username harus 3–32 karakter (huruf kecil, angka, titik, garis bawah, atau tanda hubung).',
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

  const payload: StoredCredentialsPayload = {
    username,
    passcodeHash: hashPasscode(trimmed),
    updatedAt: new Date().toISOString(),
  };

  await persistStoredCredentials(payload);
  return { ok: true, username };
}

export async function authenticateAdminCredentials(
  passcode: string,
  rawUsername?: string,
): Promise<{ ok: boolean; username?: string }> {
  const candidatePasscode = passcode.trim();
  if (!candidatePasscode) {
    return { ok: false };
  }

  const candidateUsername = rawUsername ? normalizeUsername(rawUsername) : '';
  const stored = await readStoredCredentials();

  if (stored) {
    const usernameMatches =
      !candidateUsername || constantTimeStringMatch(candidateUsername, stored.username);
    if (usernameMatches && verifyPasscodeHash(candidatePasscode, stored.passcodeHash)) {
      return { ok: true, username: stored.username };
    }
    return { ok: false };
  }

  const envPasscode = getEnvPasscode();
  if (envPasscode) {
    const expectedUsername = getEnvUsername();
    const usernameMatches =
      !candidateUsername || constantTimeStringMatch(candidateUsername, expectedUsername);
    if (usernameMatches && constantTimeStringMatch(candidatePasscode, envPasscode)) {
      return { ok: true, username: expectedUsername };
    }
  }

  return { ok: false };
}

export async function updateAdminCredentials(input: {
  currentPasscode: string;
  newUsername: string;
  newPasscode?: string;
}): Promise<{
  ok: boolean;
  username?: string;
  error?: string;
  statusCode?: number;
}> {
  const authCheck = await authenticateAdminCredentials(input.currentPasscode);
  if (!authCheck.ok) {
    return {
      ok: false,
      statusCode: 401,
      error: 'Kata sandi saat ini tidak sesuai.',
    };
  }

  const nextUsername = normalizeUsername(input.newUsername);
  if (!isValidUsername(nextUsername)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Username baru harus 3–32 karakter (huruf kecil, angka, titik, _, atau -).',
    };
  }

  const trimmedNewPass = (input.newPasscode ?? '').trim();
  const nextPasscodeToHash = trimmedNewPass || input.currentPasscode.trim();

  if (trimmedNewPass && (trimmedNewPass.length < 8 || trimmedNewPass.length > 128)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Kata sandi baru minimal 8 karakter dan maksimal 128 karakter.',
    };
  }

  const payload: StoredCredentialsPayload = {
    username: nextUsername,
    passcodeHash: hashPasscode(nextPasscodeToHash),
    updatedAt: new Date().toISOString(),
  };

  await persistStoredCredentials(payload);
  return { ok: true, username: nextUsername };
}

export async function resetAdminCredentials(currentPasscode: string): Promise<{
  ok: boolean;
  modeAfterReset?: AdminAuthMode;
  error?: string;
  statusCode?: number;
}> {
  const authCheck = await authenticateAdminCredentials(currentPasscode);
  if (!authCheck.ok) {
    return {
      ok: false,
      statusCode: 401,
      error: 'Kata sandi saat ini tidak sesuai untuk melakukan reset.',
    };
  }

  memoryCredentials = null;
  deleteRuntimeSetting(ADMIN_CREDENTIALS_KEY);
  await deleteSettingFromDb(ADMIN_CREDENTIALS_KEY);
  await deleteSettingFromDb(ADMIN_PASSCODE_KEY);

  return {
    ok: true,
    modeAfterReset: getEnvPasscode() ? 'env' : 'unclaimed',
  };
}

function signTokenPayload(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
}

export function createAdminSessionToken(username = DEFAULT_USERNAME): {
  token: string;
  username: string;
  expiresAt: string;
} {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expSeconds = nowSeconds + TOKEN_TTL_SECONDS;
  const payload: AdminTokenPayload = {
    sub: 'admin',
    username,
    iat: nowSeconds,
    exp: expSeconds,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signTokenPayload(encodedPayload);

  return {
    token: `${encodedPayload}.${signature}`,
    username,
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

    return {
      sub: 'admin',
      username: typeof parsed.username === 'string' ? parsed.username : DEFAULT_USERNAME,
      iat: parsed.iat,
      exp: parsed.exp,
    };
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

const ADMIN_SESSION_COOKIE = 'sinnay_admin_session';

function isSecureRequest(req: Request): boolean {
  const forwardedProto = String(req.headers['x-forwarded-proto'] ?? '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return req.secure || forwardedProto === 'https' || process.env.NODE_ENV === 'production';
}

export function setAdminSessionCookie(req: Request, res: Response, token: string): void {
  const encoded = encodeURIComponent(token);
  const attributes = isSecureRequest(req)
    ? [
        `${ADMIN_SESSION_COOKIE}=${encoded}`,
        'Path=/',
        `Max-Age=${TOKEN_TTL_SECONDS}`,
        'HttpOnly',
        'Secure',
        'SameSite=None',
        'Partitioned',
      ]
    : [
        `${ADMIN_SESSION_COOKIE}=${encoded}`,
        'Path=/',
        `Max-Age=${TOKEN_TTL_SECONDS}`,
        'HttpOnly',
        'SameSite=Lax',
      ];
  res.append('Set-Cookie', attributes.join('; '));
}

export function clearAdminSessionCookie(req: Request, res: Response): void {
  const attributes = isSecureRequest(req)
    ? [
        `${ADMIN_SESSION_COOKIE}=`,
        'Path=/',
        'Max-Age=0',
        'HttpOnly',
        'Secure',
        'SameSite=None',
        'Partitioned',
      ]
    : [`${ADMIN_SESSION_COOKIE}=`, 'Path=/', 'Max-Age=0', 'HttpOnly', 'SameSite=Lax'];
  res.append('Set-Cookie', attributes.join('; '));
}

export function extractAdminCookieToken(req: Request): string | null {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) {
    return null;
  }

  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const name = part.slice(0, idx).trim();
    if (name !== ADMIN_SESSION_COOKIE) continue;
    const rawValue = part.slice(idx + 1).trim();
    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }
  return null;
}

export function getAdminSessionFromRequest(req: Request): {
  token: string;
  username: string;
  expiresAt: string;
  via: 'bearer' | 'cookie';
} | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    const verified = verifyAdminSessionToken(token);
    if (verified) {
      return {
        token,
        username: verified.username,
        expiresAt: new Date(verified.exp * 1000).toISOString(),
        via: 'bearer',
      };
    }
  }

  const cookieToken = extractAdminCookieToken(req);
  if (cookieToken) {
    const verified = verifyAdminSessionToken(cookieToken);
    if (verified) {
      return {
        token: cookieToken,
        username: verified.username,
        expiresAt: new Date(verified.exp * 1000).toISOString(),
        via: 'cookie',
      };
    }
  }

  return null;
}

function hasValidCsrfGuard(req: Request): boolean {
  // Custom header cannot be set by cross-site HTML forms without CORS preflight approval
  const requestedWith = String(req.headers['x-requested-with'] ?? '').trim();
  if (requestedWith.length > 0) {
    return true;
  }

  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? '')
    .split(',')[0]
    .trim();

  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  return false;
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const session = getAdminSessionFromRequest(req);
  if (!session) {
    res.status(401).json({
      status: 'error',
      message: 'Sesi admin tidak valid atau telah kedaluwarsa. Silakan masuk kembali.',
    });
    return;
  }

  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());
  if (session.via === 'cookie' && isMutation && !hasValidCsrfGuard(req)) {
    res.status(403).json({
      status: 'error',
      message: 'Permintaan tidak valid (verifikasi asal gagal).',
    });
    return;
  }

  next();
}
