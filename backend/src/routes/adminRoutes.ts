import { Router } from 'express';
import {
  authenticateAdminCredentials,
  checkAdminAuthRateLimit,
  claimInitialAdminPasscode,
  clearAdminSessionCookie,
  createAdminSessionToken,
  getAdminAccountInfo,
  getAdminAuthStatus,
  getAdminSessionFromRequest,
  requireAdminAuth,
  resetAdminCredentials,
  setAdminSessionCookie,
  updateAdminCredentials,
} from '../auth/adminAuth.ts';
import {
  createEventRecord,
  deleteEventRecord,
  listAllEventsAdmin,
  updateEventRecord,
} from '../db/eventsRepository.ts';
import {
  deleteInquiryRecord,
  listInquiriesAdmin,
  updateInquiryStatus,
} from '../db/inquiriesRepository.ts';
import { getSiteSettings, saveSiteSettings } from '../db/siteSettingsRepository.ts';
import {
  isValidInquiryStatus,
  validateEventAdminPayload,
} from '../validators/eventAdminValidator.ts';

export const adminRouter = Router();

// Public auth status endpoint (exposes only setup/auth mode, never secrets)
adminRouter.get('/auth/status', async (_req, res) => {
  try {
    const status = await getAdminAuthStatus();
    res.status(200).json({
      status: 'success',
      data: status,
    });
  } catch (err) {
    console.error('Admin auth status error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memeriksa status autentikasi admin.',
    });
  }
});

// One-time initial admin username + password setup
adminRouter.post('/auth/setup', async (req, res) => {
  if (!checkAdminAuthRateLimit(req)) {
    res.status(429).json({
      status: 'error',
      message: 'Terlalu banyak percobaan. Silakan tunggu beberapa menit.',
    });
    return;
  }

  const username = typeof req.body?.username === 'string' ? req.body.username : 'admin';
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';

  try {
    const result = await claimInitialAdminPasscode(passcode, username);
    if (!result.ok) {
      res.status(result.statusCode ?? 400).json({
        status: 'error',
        message: result.error ?? 'Gagal menetapkan akses admin.',
      });
      return;
    }

    const session = createAdminSessionToken(result.username ?? 'admin');
    setAdminSessionCookie(req, res, session.token);
    res.status(201).json({
      status: 'success',
      message: 'Akun admin berhasil ditetapkan.',
      data: session,
    });
  } catch (err) {
    console.error('Admin setup error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan konfigurasi admin.',
    });
  }
});

// Admin login (accepts username + passcode)
adminRouter.post('/auth/login', async (req, res) => {
  if (!checkAdminAuthRateLimit(req)) {
    res.status(429).json({
      status: 'error',
      message: 'Terlalu banyak percobaan masuk. Silakan coba lagi dalam 15 menit.',
    });
    return;
  }

  const username = typeof req.body?.username === 'string' ? req.body.username : '';
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';

  try {
    const authStatus = await getAdminAuthStatus();
    if (authStatus.requiresSetup) {
      res.status(409).json({
        status: 'error',
        message: 'Akun admin belum ditetapkan. Lakukan aktivasi awal terlebih dahulu.',
      });
      return;
    }

    const auth = await authenticateAdminCredentials(passcode, username);
    if (!auth.ok) {
      res.status(401).json({
        status: 'error',
        message: 'Username atau kata sandi admin tidak sesuai.',
      });
      return;
    }

    const session = createAdminSessionToken(auth.username ?? 'admin');
    setAdminSessionCookie(req, res, session.token);
    res.status(200).json({
      status: 'success',
      data: session,
    });
  } catch (err) {
    console.error('Admin login error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memverifikasi akses admin.',
    });
  }
});

// Restore existing HttpOnly cookie session on page reload (never returns sensitive secrets if unauthenticated)
adminRouter.get('/auth/session', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const session = getAdminSessionFromRequest(req);
  if (!session) {
    res.status(200).json({
      status: 'success',
      authenticated: false,
      data: null,
    });
    return;
  }

  res.status(200).json({
    status: 'success',
    authenticated: true,
    data: {
      token: session.token,
      username: session.username,
      expiresAt: session.expiresAt,
    },
  });
});

// Explicit logout clears the HttpOnly session cookie
adminRouter.post('/auth/logout', (req, res) => {
  clearAdminSessionCookie(req, res);
  res.status(200).json({
    status: 'success',
    message: 'Sesi admin berhasil diakhiri.',
  });
});

// All routes below require a valid Bearer admin token or HttpOnly session cookie
adminRouter.use(requireAdminAuth);

// Overview KPI summary
adminRouter.get('/overview', async (_req, res) => {
  try {
    const [events, inquiries] = await Promise.all([
      listAllEventsAdmin(),
      listInquiriesAdmin(),
    ]);

    const publishedEvents = events.filter((event) => event.isPublished).length;
    const featuredEvents = events.filter((event) => event.featured).length;
    const newInquiries = inquiries.filter((inq) => inq.status === 'new').length;
    const proposalSentInquiries = inquiries.filter((inq) => inq.status === 'proposal_sent').length;

    res.status(200).json({
      status: 'success',
      data: {
        totalEvents: events.length,
        publishedEvents,
        draftEvents: events.length - publishedEvents,
        featuredEvents,
        totalInquiries: inquiries.length,
        newInquiries,
        proposalSentInquiries,
        recentInquiries: inquiries.slice(0, 5),
      },
    });
  } catch (err) {
    console.error('Admin overview error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memuat ringkasan dashboard.',
    });
  }
});

// Site settings (Content, SEO, Branding, Layout, Cursor)
adminRouter.get('/settings', async (_req, res) => {
  try {
    const settings = await getSiteSettings();
    res.status(200).json({
      status: 'success',
      data: settings,
    });
  } catch (err) {
    console.error('Admin get settings error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memuat pengaturan website.',
    });
  }
});

adminRouter.put('/settings', async (req, res) => {
  try {
    const saved = await saveSiteSettings(req.body);
    res.status(200).json({
      status: 'success',
      message: 'Pengaturan website berhasil disimpan dan langsung aktif.',
      data: saved.settings,
      storage: saved.storage,
    });
  } catch (err) {
    console.error('Admin save settings error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan pengaturan website.',
    });
  }
});

// Account credentials info, update & reset
adminRouter.get('/account', async (_req, res) => {
  try {
    const account = await getAdminAccountInfo();
    res.status(200).json({
      status: 'success',
      data: account,
    });
  } catch (err) {
    console.error('Admin account info error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memuat informasi akun admin.',
    });
  }
});

adminRouter.post('/account/credentials', async (req, res) => {
  if (!checkAdminAuthRateLimit(req)) {
    res.status(429).json({
      status: 'error',
      message: 'Terlalu banyak percobaan. Silakan tunggu beberapa menit.',
    });
    return;
  }

  const currentPasscode =
    typeof req.body?.currentPasscode === 'string' ? req.body.currentPasscode : '';
  const newUsername = typeof req.body?.newUsername === 'string' ? req.body.newUsername : '';
  const newPasscode = typeof req.body?.newPasscode === 'string' ? req.body.newPasscode : '';

  try {
    const result = await updateAdminCredentials({
      currentPasscode,
      newUsername,
      newPasscode,
    });

    if (!result.ok) {
      res.status(result.statusCode ?? 400).json({
        status: 'error',
        message: result.error ?? 'Gagal memperbarui kredensial admin.',
      });
      return;
    }

    const refreshedSession = createAdminSessionToken(result.username ?? 'admin');
    setAdminSessionCookie(req, res, refreshedSession.token);
    res.status(200).json({
      status: 'success',
      message: 'Username dan kata sandi admin berhasil diperbarui.',
      data: refreshedSession,
    });
  } catch (err) {
    console.error('Admin update credentials error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui kredensial admin.',
    });
  }
});

adminRouter.post('/account/reset', async (req, res) => {
  if (!checkAdminAuthRateLimit(req)) {
    res.status(429).json({
      status: 'error',
      message: 'Terlalu banyak percobaan. Silakan tunggu beberapa menit.',
    });
    return;
  }

  const currentPasscode =
    typeof req.body?.currentPasscode === 'string' ? req.body.currentPasscode : '';

  try {
    const result = await resetAdminCredentials(currentPasscode);
    if (!result.ok) {
      res.status(result.statusCode ?? 400).json({
        status: 'error',
        message: result.error ?? 'Gagal mereset akun admin.',
      });
      return;
    }

    clearAdminSessionCookie(req, res);
    res.status(200).json({
      status: 'success',
      message:
        result.modeAfterReset === 'env'
          ? 'Kredensial kustom direset. Akun kembali menggunakan konfigurasi server (ADMIN_PASSCODE).'
          : 'Akun admin berhasil direset. Silakan tetapkan username dan kata sandi baru.',
      data: {
        modeAfterReset: result.modeAfterReset,
      },
    });
  } catch (err) {
    console.error('Admin reset credentials error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal mereset akun admin.',
    });
  }
});

// Events CRUD
adminRouter.get('/events', async (_req, res) => {
  try {
    const events = await listAllEventsAdmin();
    res.status(200).json({
      status: 'success',
      total: events.length,
      events,
    });
  } catch (err) {
    console.error('Admin list events error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar proyek event.',
    });
  }
});

adminRouter.post('/events', async (req, res) => {
  const validation = validateEventAdminPayload(req.body);
  if (!validation.valid || !validation.data) {
    res.status(400).json({
      status: 'validation_error',
      message: 'Mohon periksa kembali data proyek yang diisi.',
      errors: validation.errors,
    });
    return;
  }

  try {
    const created = await createEventRecord(validation.data);
    res.status(201).json({
      status: 'success',
      message: 'Proyek event berhasil ditambahkan.',
      event: created,
    });
  } catch (err) {
    const pgCode = (err as { code?: string }).code;
    if (pgCode === '23505') {
      res.status(409).json({
        status: 'validation_error',
        message: 'Slug URL sudah digunakan oleh proyek lain.',
        errors: { slug: 'Slug URL harus unik.' },
      });
      return;
    }

    console.error('Admin create event error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan proyek event baru.',
    });
  }
});

adminRouter.put('/events/:id', async (req, res) => {
  const eventId = req.params.id?.trim();
  if (!eventId || eventId.length > 80) {
    res.status(400).json({
      status: 'error',
      message: 'ID proyek tidak valid.',
    });
    return;
  }

  const validation = validateEventAdminPayload(req.body);
  if (!validation.valid || !validation.data) {
    res.status(400).json({
      status: 'validation_error',
      message: 'Mohon periksa kembali data proyek yang diisi.',
      errors: validation.errors,
    });
    return;
  }

  try {
    const updated = await updateEventRecord(eventId, validation.data);
    if (!updated) {
      res.status(404).json({
        status: 'error',
        message: 'Proyek event tidak ditemukan.',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      message: 'Perubahan proyek berhasil disimpan.',
      event: updated,
    });
  } catch (err) {
    const pgCode = (err as { code?: string }).code;
    if (pgCode === '23505') {
      res.status(409).json({
        status: 'validation_error',
        message: 'Slug URL sudah digunakan oleh proyek lain.',
        errors: { slug: 'Slug URL harus unik.' },
      });
      return;
    }

    console.error('Admin update event error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui proyek event.',
    });
  }
});

adminRouter.delete('/events/:id', async (req, res) => {
  const eventId = req.params.id?.trim();
  if (!eventId || eventId.length > 80) {
    res.status(400).json({
      status: 'error',
      message: 'ID proyek tidak valid.',
    });
    return;
  }

  try {
    const deleted = await deleteEventRecord(eventId);
    if (!deleted) {
      res.status(404).json({
        status: 'error',
        message: 'Proyek event tidak ditemukan.',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      message: 'Proyek event berhasil dihapus.',
    });
  } catch (err) {
    console.error('Admin delete event error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal menghapus proyek event.',
    });
  }
});

// Inquiries management
adminRouter.get('/inquiries', async (req, res) => {
  const rawStatus = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  let statusFilter: 'new' | 'reviewed' | 'proposal_sent' | 'closed' | undefined;

  if (rawStatus && rawStatus !== 'all') {
    if (!isValidInquiryStatus(rawStatus)) {
      res.status(400).json({
        status: 'error',
        message: 'Filter status inquiry tidak valid.',
      });
      return;
    }
    statusFilter = rawStatus;
  }

  try {
    const inquiries = await listInquiriesAdmin(statusFilter);
    res.status(200).json({
      status: 'success',
      total: inquiries.length,
      inquiries,
    });
  } catch (err) {
    console.error('Admin list inquiries error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar inquiry klien.',
    });
  }
});

adminRouter.patch('/inquiries/:referenceId/status', async (req, res) => {
  const referenceId = req.params.referenceId?.trim();
  const nextStatus = req.body?.status;

  if (!referenceId || referenceId.length > 40) {
    res.status(400).json({
      status: 'error',
      message: 'Nomor referensi inquiry tidak valid.',
    });
    return;
  }

  if (!isValidInquiryStatus(nextStatus)) {
    res.status(400).json({
      status: 'error',
      message: 'Status inquiry tidak valid.',
    });
    return;
  }

  try {
    const updated = await updateInquiryStatus(referenceId, nextStatus);
    if (!updated) {
      res.status(404).json({
        status: 'error',
        message: 'Inquiry klien tidak ditemukan.',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      message: 'Status inquiry berhasil diperbarui.',
      inquiry: updated,
    });
  } catch (err) {
    console.error('Admin update inquiry status error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui status inquiry.',
    });
  }
});

adminRouter.delete('/inquiries/:referenceId', async (req, res) => {
  const referenceId = req.params.referenceId?.trim();
  if (!referenceId || referenceId.length > 40) {
    res.status(400).json({
      status: 'error',
      message: 'Nomor referensi inquiry tidak valid.',
    });
    return;
  }

  try {
    const deleted = await deleteInquiryRecord(referenceId);
    if (!deleted) {
      res.status(404).json({
        status: 'error',
        message: 'Inquiry klien tidak ditemukan.',
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      message: 'Inquiry klien berhasil dihapus.',
    });
  } catch (err) {
    console.error('Admin delete inquiry error:', (err as Error).message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal menghapus inquiry klien.',
    });
  }
});
