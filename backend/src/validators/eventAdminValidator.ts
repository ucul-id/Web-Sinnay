import {
  EVENT_CATEGORIES,
  type EventCategoryId,
  type EventMetricRecord,
} from '../data/eventsData.ts';

export type ValidEventCategory = Exclude<EventCategoryId, 'all'>;
export type InquiryStatus = 'new' | 'reviewed' | 'proposal_sent' | 'closed';

export interface SanitizedEventAdminInput {
  slug: string;
  title: string;
  client: string;
  category: ValidEventCategory;
  categoryLabel: string;
  year: string;
  location: string;
  venue: string;
  attendees: string;
  imageUrl: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  metrics: EventMetricRecord[];
  featured: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface EventAdminValidationResult {
  valid: boolean;
  data?: SanitizedEventAdminInput;
  errors?: Record<string, string>;
}

const VALID_CATEGORIES = new Set<ValidEventCategory>([
  'concert-festival',
  'brand-activation',
  'conference-summit',
  'fashion-gala',
]);

const VALID_INQUIRY_STATUSES = new Set<InquiryStatus>([
  'new',
  'reviewed',
  'proposal_sent',
  'closed',
]);

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90);
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/') && !url.startsWith('//')) {
    return /^\/[a-zA-Z0-9/_\-.]+$/.test(url);
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getCategoryLabel(category: ValidEventCategory): string {
  return EVENT_CATEGORIES.find((item) => item.id === category)?.label ?? 'Event';
}

export function validateEventAdminPayload(payload: unknown): EventAdminValidationResult {
  if (!payload || typeof payload !== 'object') {
    return {
      valid: false,
      errors: { form: 'Format data proyek tidak valid.' },
    };
  }

  const raw = payload as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const title = cleanText(raw.title, 140);
  const rawSlug = cleanText(raw.slug, 100);
  const slug = slugify(rawSlug || title);
  const client = cleanText(raw.client, 140);
  const category = cleanText(raw.category, 40) as ValidEventCategory;
  const year = cleanText(raw.year, 4);
  const location = cleanText(raw.location, 80);
  const venue = cleanText(raw.venue, 160);
  const attendees = cleanText(raw.attendees, 80);
  const imageUrl = cleanText(raw.imageUrl, 500);
  const imageAlt = cleanText(raw.imageAlt, 220) || title;
  const summary = cleanText(raw.summary, 600);
  const challenge = cleanText(raw.challenge, 1000);
  const solution = cleanText(raw.solution, 1000);

  if (title.length < 3) {
    errors.title = 'Judul proyek minimal 3 karakter.';
  }
  if (slug.length < 3) {
    errors.slug = 'Slug URL minimal 3 karakter huruf atau angka.';
  }
  if (client.length < 2) {
    errors.client = 'Nama klien wajib diisi.';
  }
  if (!VALID_CATEGORIES.has(category)) {
    errors.category = 'Pilih kategori event yang valid.';
  }
  if (!/^(19|20)\d{2}$/.test(year)) {
    errors.year = 'Tahun harus berupa 4 digit (contoh: 2025).';
  }
  if (location.length < 2) {
    errors.location = 'Kota/lokasi wajib diisi.';
  }
  if (venue.length < 2) {
    errors.venue = 'Nama venue wajib diisi.';
  }
  if (attendees.length < 2) {
    errors.attendees = 'Skala audiens wajib diisi.';
  }
  if (!isSafeImageUrl(imageUrl)) {
    errors.imageUrl = 'URL gambar harus berupa path lokal (/...) atau tautan https:// yang valid.';
  }
  if (summary.length < 10) {
    errors.summary = 'Ringkasan proyek minimal 10 karakter.';
  }
  if (challenge.length < 10) {
    errors.challenge = 'Tantangan proyek minimal 10 karakter.';
  }
  if (solution.length < 10) {
    errors.solution = 'Solusi produksi minimal 10 karakter.';
  }

  const deliverables: string[] = Array.isArray(raw.deliverables)
    ? raw.deliverables
        .map((item) => cleanText(item, 120))
        .filter(Boolean)
        .slice(0, 12)
    : [];

  const metrics: EventMetricRecord[] = Array.isArray(raw.metrics)
    ? raw.metrics
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => ({
          label: cleanText(item.label, 60),
          value: cleanText(item.value, 40),
        }))
        .filter((item) => item.label.length > 0 && item.value.length > 0)
        .slice(0, 6)
    : [];

  const featured = Boolean(raw.featured);
  const isPublished = raw.isPublished === undefined ? true : Boolean(raw.isPublished);

  const parsedSort =
    typeof raw.sortOrder === 'number'
      ? raw.sortOrder
      : typeof raw.sortOrder === 'string' && raw.sortOrder.trim() !== ''
        ? Number(raw.sortOrder)
        : 100;
  const sortOrder =
    Number.isFinite(parsedSort) && parsedSort >= 0 && parsedSort <= 9999
      ? Math.round(parsedSort)
      : 100;

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      slug,
      title,
      client,
      category,
      categoryLabel: getCategoryLabel(category),
      year,
      location,
      venue,
      attendees,
      imageUrl,
      imageAlt,
      summary,
      challenge,
      solution,
      deliverables,
      metrics,
      featured,
      isPublished,
      sortOrder,
    },
  };
}

export function isValidInquiryStatus(value: unknown): value is InquiryStatus {
  return typeof value === 'string' && VALID_INQUIRY_STATUSES.has(value as InquiryStatus);
}
