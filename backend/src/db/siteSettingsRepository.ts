import { DEFAULT_SITE_SETTINGS, type SiteSettingsRecord } from '../data/siteSettingsData.ts';
import { sanitizeSiteSettings } from '../validators/siteSettingsValidator.ts';
import { getDbPool } from './pool.ts';
import { getRuntimeSetting, setRuntimeSetting } from './runtimeStore.ts';

const SITE_SETTINGS_KEY = 'site_settings_v1';

let memorySiteSettings: SiteSettingsRecord | null = null;

function parseStoredSettings(raw: string): SiteSettingsRecord {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return sanitizeSiteSettings(parsed, DEFAULT_SITE_SETTINGS);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getSiteSettings(): Promise<SiteSettingsRecord> {
  const pool = getDbPool();

  if (pool) {
    try {
      const result = await pool.query<{ value: string }>(
        `SELECT value FROM admin_settings WHERE key = $1 LIMIT 1`,
        [SITE_SETTINGS_KEY],
      );
      if (result.rows[0]?.value) {
        const parsed = parseStoredSettings(result.rows[0].value);
        memorySiteSettings = parsed;
        return parsed;
      }
    } catch (err) {
      const pgErr = err as { code?: string; message?: string };
      if (pgErr.code !== '42P01') {
        console.error('PostgreSQL getSiteSettings fallback:', pgErr.code, pgErr.message);
      }
    }
  }

  if (memorySiteSettings) {
    return memorySiteSettings;
  }

  const runtimeRaw = getRuntimeSetting(SITE_SETTINGS_KEY);
  if (runtimeRaw) {
    const parsed = parseStoredSettings(runtimeRaw);
    memorySiteSettings = parsed;
    return parsed;
  }

  return DEFAULT_SITE_SETTINGS;
}

export async function saveSiteSettings(
  payload: unknown,
): Promise<{ settings: SiteSettingsRecord; storage: 'postgresql' | 'file' }> {
  const current = await getSiteSettings();
  const nextSettings = sanitizeSiteSettings(payload, current);
  const serialized = JSON.stringify(nextSettings);

  memorySiteSettings = nextSettings;
  // Always mirror into runtime store so settings persist even if DB is temporarily unreachable
  setRuntimeSetting(SITE_SETTINGS_KEY, serialized);

  const pool = getDbPool();
  if (pool) {
    const upsertSql = `INSERT INTO admin_settings (key, value, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;

    try {
      try {
        await pool.query(upsertSql, [SITE_SETTINGS_KEY, serialized]);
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
          await pool.query(upsertSql, [SITE_SETTINGS_KEY, serialized]);
        } else {
          throw err;
        }
      }

      return { settings: nextSettings, storage: 'postgresql' };
    } catch (err) {
      console.error(
        'PostgreSQL saveSiteSettings fallback to local store:',
        (err as Error).message,
      );
    }
  }

  return { settings: nextSettings, storage: 'file' };
}
