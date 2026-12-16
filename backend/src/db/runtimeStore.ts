import fs from 'node:fs';
import path from 'node:path';

/**
 * Lightweight local JSON persistence store used automatically when PostgreSQL
 * is unavailable or lacks schema permissions (e.g. Shared Hosting fallback or preview).
 * Stored inside backend/data/runtime-store.json (outside public_html).
 */
export interface RuntimeStoreFile {
  settings?: Record<string, string>;
  events?: unknown[];
  inquiries?: unknown[];
}

const DATA_DIR = path.resolve(process.cwd(), 'backend', 'data');
const STORE_PATH = path.join(DATA_DIR, 'runtime-store.json');

let cachedStore: RuntimeStoreFile | null = null;

export function readRuntimeStore(): RuntimeStoreFile {
  if (cachedStore) {
    return cachedStore;
  }

  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as RuntimeStoreFile;
      if (parsed && typeof parsed === 'object') {
        cachedStore = parsed;
        return cachedStore;
      }
    }
  } catch (err) {
    console.error('Runtime store read error:', (err as Error).message);
  }

  cachedStore = {};
  return cachedStore;
}

export function writeRuntimeStore(mutator: (current: RuntimeStoreFile) => void): void {
  const store = readRuntimeStore();
  mutator(store);
  cachedStore = store;

  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tempPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tempPath, STORE_PATH);
  } catch (err) {
    console.error('Runtime store write error:', (err as Error).message);
  }
}

export function getRuntimeSetting(key: string): string | null {
  const store = readRuntimeStore();
  return typeof store.settings?.[key] === 'string' ? store.settings[key] : null;
}

export function setRuntimeSetting(key: string, value: string): void {
  writeRuntimeStore((store) => {
    if (!store.settings) {
      store.settings = {};
    }
    store.settings[key] = value;
  });
}

export function deleteRuntimeSetting(key: string): void {
  writeRuntimeStore((store) => {
    if (store.settings) {
      delete store.settings[key];
    }
  });
}
