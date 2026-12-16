import type { EventCategoryId, EventsApiResponse } from '../types/event';
import type {
  InquiryApiResponse,
  InquiryPayload,
  InquiryValidationErrors,
} from '../types/inquiry';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '../types/siteSettings';
import { FALLBACK_EVENT_CATEGORIES, FALLBACK_EVENTS } from './fallbackData';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 4500;

function buildApiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const response = await fetchWithTimeout(buildApiUrl('/api/site-settings'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { status?: string; data?: SiteSettings };
    if (payload.data) {
      return payload.data;
    }
    return DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit = {},
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

export function validateInquiryClientSide(payload: InquiryPayload): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (payload.name.trim().length < 2) {
    errors.name = 'Nama lengkap minimal 2 karakter.';
  }
  if (!emailRegex.test(payload.email.trim())) {
    errors.email = 'Masukkan alamat email kerja yang valid.';
  }
  if (payload.company.trim().length < 2) {
    errors.company = 'Nama brand atau perusahaan wajib diisi.';
  }
  if (!payload.eventType.trim()) {
    errors.eventType = 'Pilih kategori event.';
  }
  if (!payload.budgetRange.trim()) {
    errors.budgetRange = 'Pilih estimasi anggaran.';
  }
  if (payload.message.trim().length < 15) {
    errors.message = 'Jelaskan gambaran acara minimal 15 karakter.';
  }

  return errors;
}

export async function fetchEvents(category: EventCategoryId = 'all'): Promise<EventsApiResponse> {
  const query = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';

  try {
    const response = await fetchWithTimeout(buildApiUrl(`/api/events${query}`), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = (await response.json()) as EventsApiResponse;
    return {
      ...payload,
      source: 'api',
    };
  } catch {
    const filtered =
      category === 'all'
        ? FALLBACK_EVENTS
        : FALLBACK_EVENTS.filter((event) => event.category === category);

    return {
      status: 'success',
      total: filtered.length,
      categories: FALLBACK_EVENT_CATEGORIES,
      events: filtered,
      source: 'fallback',
    };
  }
}

export async function submitInquiry(payload: InquiryPayload): Promise<InquiryApiResponse> {
  const clientErrors = validateInquiryClientSide(payload);
  if (Object.keys(clientErrors).length > 0) {
    return {
      status: 'validation_error',
      message: 'Mohon lengkapi seluruh kolom wajib dengan benar.',
      errors: clientErrors,
    };
  }

  try {
    const response = await fetchWithTimeout(buildApiUrl('/api/inquiries'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as InquiryApiResponse;

    if (response.status === 400 || response.status === 429) {
      return {
        ...data,
        source: 'api',
      };
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return {
      ...data,
      source: 'api',
    };
  } catch {
    // Graceful preview fallback when the standalone backend API is not reachable
    const suffix = Math.random().toString(16).slice(2, 8).toUpperCase();
    return {
      status: 'success',
      message:
        'Brief proyek Anda telah tercatat dalam mode pratinjau lokal. Saat terhubung ke server API, tim Sinnay Event Creation akan menerima brief ini secara langsung.',
      data: {
        referenceId: `SNY-${new Date().getFullYear()}-${suffix}`,
        receivedAt: new Date().toISOString(),
        company: payload.company.trim(),
        eventType: payload.eventType,
      },
      source: 'fallback',
    };
  }
}
