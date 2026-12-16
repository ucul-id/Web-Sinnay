import crypto from 'node:crypto';
import type { SanitizedInquiryInput } from '../validators/inquiryValidator.ts';
import { getDbPool } from './pool.ts';

export interface StoredInquiryRecord extends SanitizedInquiryInput {
  referenceId: string;
  receivedAt: string;
}

const memoryFallbackStore: StoredInquiryRecord[] = [];
const MAX_FALLBACK_RECORDS = 200;

export async function createInquiryRecord(
  input: SanitizedInquiryInput,
): Promise<StoredInquiryRecord> {
  const referenceId = `SNY-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const receivedAt = new Date().toISOString();

  const pool = getDbPool();

  if (pool) {
    const result = await pool.query<{ reference_id: string; created_at: Date }>(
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
       RETURNING reference_id, created_at`,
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
      receivedAt: row?.created_at ? new Date(row.created_at).toISOString() : receivedAt,
    };
  }

  const record: StoredInquiryRecord = {
    ...input,
    referenceId,
    receivedAt,
  };

  memoryFallbackStore.unshift(record);
  if (memoryFallbackStore.length > MAX_FALLBACK_RECORDS) {
    memoryFallbackStore.pop();
  }

  return record;
}
