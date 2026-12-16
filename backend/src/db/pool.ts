import { Pool } from 'pg';

let poolInstance: Pool | null = null;

/**
 * Returns a shared PostgreSQL connection pool when DATABASE_URL is configured.
 * Sized conservatively (max: 5) to fit shared hosting connection limits cleanly.
 */
export function getDbPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    return null;
  }

  if (!poolInstance) {
    const useSsl = process.env.PG_SSL === 'true';
    poolInstance = new Pool({
      connectionString,
      max: Number(process.env.PG_POOL_MAX || 5),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 4_000,
      ssl: useSsl ? { rejectUnauthorized: true } : undefined,
    });

    poolInstance.on('error', (err) => {
      console.error('PostgreSQL pool idle client error:', err.message);
    });
  }

  return poolInstance;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}
