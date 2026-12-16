export const INQUIRY_EVENT_TYPES = [
  'Konser & Festival Musik',
  'Brand Activation & Pameran',
  'Konferensi & Corporate Summit',
  'Fashion Show & Gala Dinner',
  'Peluncuran Produk & Lainnya',
] as const;

export type InquiryEventType = (typeof INQUIRY_EVENT_TYPES)[number];

export const INQUIRY_BUDGET_RANGES = [
  'Rp 150 jt – Rp 350 jt',
  'Rp 350 jt – Rp 750 jt',
  'Rp 750 jt – Rp 1,5 M',
  'Di atas Rp 1,5 M',
  'Masih dalam tahap estimasi',
] as const;

export type BudgetRange = (typeof INQUIRY_BUDGET_RANGES)[number];

export interface InquiryPayload {
  name: string;
  email: string;
  company: string;
  eventType: InquiryEventType | string;
  targetDate: string;
  budgetRange: BudgetRange | string;
  message: string;
}

export type InquiryValidationErrors = Partial<Record<keyof InquiryPayload | '_form', string>>;

export interface InquiryReceipt {
  referenceId: string;
  receivedAt: string;
  company: string;
  eventType: string;
}

export interface InquiryApiResponse {
  status: 'success' | 'validation_error' | 'error';
  message: string;
  data?: InquiryReceipt;
  errors?: InquiryValidationErrors;
  source?: 'api' | 'fallback';
}
