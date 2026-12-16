export const ALLOWED_EVENT_TYPES = [
  'Konser & Festival Musik',
  'Brand Activation & Pameran',
  'Konferensi & Corporate Summit',
  'Fashion Show & Gala Dinner',
  'Peluncuran Produk & Lainnya',
] as const;

export const ALLOWED_BUDGET_RANGES = [
  'Rp 150 jt – Rp 350 jt',
  'Rp 350 jt – Rp 750 jt',
  'Rp 750 jt – Rp 1,5 M',
  'Di atas Rp 1,5 M',
  'Masih dalam tahap estimasi',
] as const;

export interface SanitizedInquiryInput {
  name: string;
  email: string;
  company: string;
  eventType: string;
  targetDate: string;
  budgetRange: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  data?: SanitizedInquiryInput;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function cleanText(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  // Strip ASCII control characters while preserving standard newlines/spaces
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function validateInquiryPayload(body: unknown): ValidationResult {
  const errors: Record<string, string> = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      errors: { _form: 'Format permintaan tidak valid.' },
    };
  }

  const raw = body as Record<string, unknown>;
  const name = cleanText(raw.name);
  const email = cleanText(raw.email).toLowerCase();
  const company = cleanText(raw.company);
  const eventType = cleanText(raw.eventType);
  const targetDate = cleanText(raw.targetDate);
  const budgetRange = cleanText(raw.budgetRange);
  const message = cleanText(raw.message);

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Nama lengkap wajib diisi (2–100 karakter).';
  }

  if (!email || email.length > 160 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Masukkan alamat email kerja yang valid.';
  }

  if (company.length < 2 || company.length > 120) {
    errors.company = 'Nama brand atau perusahaan wajib diisi (2–120 karakter).';
  }

  if (!ALLOWED_EVENT_TYPES.includes(eventType as (typeof ALLOWED_EVENT_TYPES)[number])) {
    errors.eventType = 'Pilih jenis event yang tersedia.';
  }

  if (targetDate) {
    if (!DATE_REGEX.test(targetDate)) {
      errors.targetDate = 'Format estimasi tanggal tidak valid (YYYY-MM-DD).';
    } else {
      const parsed = Date.parse(targetDate);
      if (Number.isNaN(parsed)) {
        errors.targetDate = 'Estimasi tanggal tidak valid.';
      }
    }
  }

  if (!ALLOWED_BUDGET_RANGES.includes(budgetRange as (typeof ALLOWED_BUDGET_RANGES)[number])) {
    errors.budgetRange = 'Pilih rentang estimasi anggaran.';
  }

  if (message.length < 15 || message.length > 2000) {
    errors.message = 'Ceritakan kebutuhan event minimal 15 karakter (maksimal 2.000 karakter).';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      name,
      email,
      company,
      eventType,
      targetDate,
      budgetRange,
      message,
    },
  };
}
