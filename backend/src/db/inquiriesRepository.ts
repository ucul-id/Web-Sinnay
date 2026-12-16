import crypto from 'node:crypto';
import type { InquiryStatus } from '../validators/eventAdminValidator.ts';
import type { SanitizedInquiryInput } from '../validators/inquiryValidator.ts';
import { getDbPool } from './pool.ts';
import { readRuntimeStore, writeRuntimeStore } from './runtimeStore.ts';

export interface StoredInquiryRecord extends SanitizedInquiryInput {
  referenceId: string;
  status: InquiryStatus;
  receivedAt: string;
}

interface InquiryDbRow {
  reference_id: string;
  name: string;
  email: string;
  company: string;
  event_type: string;
  target_date: Date | string | null;
  budget_range: string;
  message: string;
  status: InquiryStatus;
  created_at: Date | string;
}

const MAX_FALLBACK_RECORDS = 200;

function loadFallbackInquiries(): StoredInquiryRecord[] {
  const stored = readRuntimeStore().inquiries;
  if (Array.isArray(stored)) {
    return stored as StoredInquiryRecord[];
  }
  return [];
}

const memoryFallbackStore: StoredInquiryRecord[] = loadFallbackInquiries();

function persistFallbackInquiries(): void {
  writeRuntimeStore((store) => {
    store.inquiries = memoryFallbackStore;
  });
}

function formatDateOnly(value: Date | string | null): string {
  if (!value) return '';
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
}

function mapRowToInquiry(row: InquiryDbRow): StoredInquiryRecord {
  return {
    referenceId: row.reference_id,
    name: row.name,
    email: row.email,
    company: row.company,
    eventType: row.event_type,
    targetDate: formatDateOnly(row.target_date),
    budgetRange: row.budget_range,
    message: row.message,
    status: row.status,
    receivedAt: new Date(row.created_at).toISOString(),
  };
}

export async function createInquiryRecord(
  input: SanitizedInquiryInput,
): Promise<StoredInquiryRecord> {
  const referenceId = `SNY-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const receivedAt = new Date().toISOString();

  const pool = getDbPool();

  if (pool) {
    try {
      const result = await pool.query<{
        reference_id: string;
        status: InquiryStatus;
        created_at: Date;
      }>(
        `INSERT INTO inquiries (
           reference_id,
           name,
           email,
           company,
           event_type,
           target_date,
           budget_range,
           message
         )
         VALUES ($1, $2, $3, $4, $5, NULLIF($6, '')::date, $7, $8)
         RETURNING reference_id, status, created_at`,
        [
          referenceId,
          input.name,
          input.email,
          input.company,
          input.eventType,
          input.targetDate,
          input.budgetRange,
          input.message,
        ],
      );

      const row = result.rows[0];
      return {
        ...input,
        referenceId: row?.reference_id ?? referenceId,
        status: row?.status ?? 'new',
        receivedAt: row?.created_at ? new Date(row.created_at).toISOString() : receivedAt,
      };
    } catch (err) {
      console.error(
        'PostgreSQL createInquiryRecord error, falling back to local store:',
        (err as Error).message,
      );
    }
  }

  const record: StoredInquiryRecord = {
    ...input,
    referenceId,
    status: 'new',
    receivedAt,
  };

  memoryFallbackStore.unshift(record);
  if (memoryFallbackStore.length > MAX_FALLBACK_RECORDS) {
    memoryFallbackStore.pop();
  }
  persistFallbackInquiries();

  return record;
}

export async function listInquiriesAdmin(
  statusFilter?: InquiryStatus,
): Promise<StoredInquiryRecord[]> {
  const pool = getDbPool();

  if (pool) {
    try {
      const sql = statusFilter
        ? `SELECT reference_id, name, email, company, event_type, target_date,
                  budget_range, message, status, created_at
           FROM inquiries
           WHERE status = $1
           ORDER BY created_at DESC
           LIMIT 200`
        : `SELECT reference_id, name, email, company, event_type, target_date,
                  budget_range, message, status, created_at
           FROM inquiries
           ORDER BY created_at DESC
           LIMIT 200`;

      const params = statusFilter ? [statusFilter] : [];
      const result = await pool.query<InquiryDbRow>(sql, params);
      return result.rows.map(mapRowToInquiry);
    } catch (err) {
      console.error(
        'PostgreSQL listInquiriesAdmin error, falling back to local store:',
        (err as Error).message,
      );
    }
  }

  if (!statusFilter) {
    return [...memoryFallbackStore];
  }
  return memoryFallbackStore.filter((item) => item.status === statusFilter);
}

export async function updateInquiryStatus(
  referenceId: string,
  status: InquiryStatus,
): Promise<StoredInquiryRecord | null> {
  const pool = getDbPool();

  if (pool) {
    try {
      const result = await pool.query<InquiryDbRow>(
        `UPDATE inquiries
         SET status = $2
         WHERE reference_id = $1
         RETURNING reference_id, name, email, company, event_type, target_date,
                   budget_range, message, status, created_at`,
        [referenceId, status],
      );
      return result.rows[0] ? mapRowToInquiry(result.rows[0]) : null;
    } catch (err) {
      console.error(
        'PostgreSQL updateInquiryStatus error, falling back to local store:',
        (err as Error).message,
      );
    }
  }

  const record = memoryFallbackStore.find((item) => item.referenceId === referenceId);
  if (!record) {
    return null;
  }
  record.status = status;
  persistFallbackInquiries();
  return { ...record };
}

export async function deleteInquiryRecord(referenceId: string): Promise<boolean> {
  const pool = getDbPool();

  if (pool) {
    try {
      const result = await pool.query<{ reference_id: string }>(
        `DELETE FROM inquiries WHERE reference_id = $1 RETURNING reference_id`,
        [referenceId],
      );
      return result.rows.length > 0;
    } catch (err) {
      console.error(
        'PostgreSQL deleteInquiryRecord error, falling back to local store:',
        (err as Error).message,
      );
    }
  }

  const index = memoryFallbackStore.findIndex((item) => item.referenceId === referenceId);
  if (index === -1) {
    return false;
  }

  memoryFallbackStore.splice(index, 1);
  persistFallbackInquiries();
  return true;
}
