import type {
  AdminAccountInfo,
  AdminAuthStatus,
  AdminEventInput,
  AdminEventRecord,
  AdminInquiryRecord,
  AdminOverviewData,
  AdminSession,
  InquiryStatus,
} from '../types/admin';
import type { SiteSettings } from '../types/siteSettings';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 8000;

export class AdminApiError extends Error {
  statusCode: number;
  validationErrors?: Record<string, string>;

  constructor(message: string, statusCode: number, validationErrors?: Record<string, string>) {
    super(message);
    this.name = 'AdminApiError';
    this.statusCode = statusCode;
    this.validationErrors = validationErrors;
  }
}

function buildUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

async function requestJson<T>(
  path: string,
  options: {
    method?: string;
    token?: string;
    body?: unknown;
  } = {},
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  try {
    const response = await fetch(buildUrl(path), {
      method: options.method ?? 'GET',
      credentials: 'include',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    let payload: Record<string, unknown> = {};
    try {
      payload = (await response.json()) as Record<string, unknown>;
    } catch {
      payload = {};
    }

    if (!response.ok) {
      const message =
        typeof payload.message === 'string'
          ? payload.message
          : `Permintaan gagal (HTTP ${response.status}).`;
      const validationErrors =
        payload.errors && typeof payload.errors === 'object'
          ? (payload.errors as Record<string, string>)
          : undefined;
      throw new AdminApiError(message, response.status, validationErrors);
    }

    return payload as T;
  } catch (err) {
    if (err instanceof AdminApiError) {
      throw err;
    }
    if ((err as Error).name === 'AbortError') {
      throw new AdminApiError('Koneksi ke server API melebihi batas waktu.', 504);
    }
    throw new AdminApiError('Tidak dapat terhubung ke server API admin.', 0);
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchAdminAuthStatus(): Promise<AdminAuthStatus> {
  const res = await requestJson<{ status: string; data: AdminAuthStatus }>('/api/admin/auth/status');
  return res.data;
}

export async function claimAdminPasscode(
  passcode: string,
  username = 'admin',
): Promise<AdminSession> {
  const res = await requestJson<{ status: string; data: AdminSession }>('/api/admin/auth/setup', {
    method: 'POST',
    body: { username, passcode },
  });
  return res.data;
}

export async function loginAdmin(passcode: string, username = ''): Promise<AdminSession> {
  const res = await requestJson<{ status: string; data: AdminSession }>('/api/admin/auth/login', {
    method: 'POST',
    body: { username, passcode },
  });
  return res.data;
}

export async function restoreAdminSession(): Promise<AdminSession | null> {
  try {
    const res = await requestJson<{
      status: string;
      authenticated: boolean;
      data: AdminSession | null;
    }>('/api/admin/auth/session');
    return res.authenticated && res.data ? res.data : null;
  } catch {
    return null;
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await requestJson<{ status: string }>('/api/admin/auth/logout', {
      method: 'POST',
    });
  } catch {
    // Ignore network errors during logout cleanup
  }
}

export async function fetchAdminOverview(token: string): Promise<AdminOverviewData> {
  const res = await requestJson<{ status: string; data: AdminOverviewData }>(
    '/api/admin/overview',
    { token },
  );
  return res.data;
}

export async function fetchAdminSettings(token: string): Promise<SiteSettings> {
  const res = await requestJson<{ status: string; data: SiteSettings }>('/api/admin/settings', {
    token,
  });
  return res.data;
}

export async function saveAdminSettings(
  token: string,
  settings: SiteSettings,
): Promise<SiteSettings> {
  const res = await requestJson<{ status: string; data: SiteSettings }>('/api/admin/settings', {
    method: 'PUT',
    token,
    body: settings,
  });
  return res.data;
}

export async function fetchAdminAccount(token: string): Promise<AdminAccountInfo> {
  const res = await requestJson<{ status: string; data: AdminAccountInfo }>('/api/admin/account', {
    token,
  });
  return res.data;
}

export async function updateAdminCredentialsApi(
  token: string,
  payload: {
    currentPasscode: string;
    newUsername: string;
    newPasscode?: string;
  },
): Promise<{ message: string; session: AdminSession }> {
  const res = await requestJson<{ status: string; message: string; data: AdminSession }>(
    '/api/admin/account/credentials',
    {
      method: 'POST',
      token,
      body: payload,
    },
  );
  return { message: res.message, session: res.data };
}

export async function resetAdminCredentialsApi(
  token: string,
  currentPasscode: string,
): Promise<{ message: string; modeAfterReset: string }> {
  const res = await requestJson<{
    status: string;
    message: string;
    data: { modeAfterReset: string };
  }>('/api/admin/account/reset', {
    method: 'POST',
    token,
    body: { currentPasscode },
  });
  return { message: res.message, modeAfterReset: res.data.modeAfterReset };
}

export async function fetchAdminEvents(token: string): Promise<AdminEventRecord[]> {
  const res = await requestJson<{ status: string; events: AdminEventRecord[] }>(
    '/api/admin/events',
    { token },
  );
  return res.events;
}

export async function createAdminEvent(
  token: string,
  payload: AdminEventInput,
): Promise<AdminEventRecord> {
  const res = await requestJson<{ status: string; event: AdminEventRecord }>('/api/admin/events', {
    method: 'POST',
    token,
    body: payload,
  });
  return res.event;
}

export async function updateAdminEvent(
  token: string,
  id: string,
  payload: AdminEventInput,
): Promise<AdminEventRecord> {
  const res = await requestJson<{ status: string; event: AdminEventRecord }>(
    `/api/admin/events/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      token,
      body: payload,
    },
  );
  return res.event;
}

export async function deleteAdminEvent(token: string, id: string): Promise<void> {
  await requestJson<{ status: string }>(`/api/admin/events/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export async function fetchAdminInquiries(
  token: string,
  status: InquiryStatus | 'all' = 'all',
): Promise<AdminInquiryRecord[]> {
  const query = status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await requestJson<{ status: string; inquiries: AdminInquiryRecord[] }>(
    `/api/admin/inquiries${query}`,
    { token },
  );
  return res.inquiries;
}

export async function updateAdminInquiryStatus(
  token: string,
  referenceId: string,
  status: InquiryStatus,
): Promise<AdminInquiryRecord> {
  const res = await requestJson<{ status: string; inquiry: AdminInquiryRecord }>(
    `/api/admin/inquiries/${encodeURIComponent(referenceId)}/status`,
    {
      method: 'PATCH',
      token,
      body: { status },
    },
  );
  return res.inquiry;
}

export async function deleteAdminInquiry(token: string, referenceId: string): Promise<void> {
  await requestJson<{ status: string }>(
    `/api/admin/inquiries/${encodeURIComponent(referenceId)}`,
    {
      method: 'DELETE',
      token,
    },
  );
}
