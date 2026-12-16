import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  ExternalLink,
  FileEdit,
  FolderKanban,
  Globe,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Mail,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  AdminApiError,
  createAdminEvent,
  deleteAdminEvent,
  deleteAdminInquiry,
  fetchAdminAccount,
  fetchAdminEvents,
  fetchAdminInquiries,
  fetchAdminOverview,
  fetchAdminSettings,
  saveAdminSettings,
  updateAdminEvent,
  updateAdminInquiryStatus,
} from '../../services/adminApiClient';
import {
  ADMIN_EVENT_CATEGORY_OPTIONS,
  INQUIRY_STATUS_LABELS,
  type AdminAccountInfo,
  type AdminEventCategory,
  type AdminEventInput,
  type AdminEventRecord,
  type AdminInquiryRecord,
  type AdminOverviewData,
  type AdminSession,
  type InquiryStatus,
} from '../../types/admin';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '../../types/siteSettings';
import { SafeMedia } from '../../ui/SafeMedia';
import { AdminAccountPanel } from './AdminAccountPanel';
import { AdminBrandingPanel } from './AdminBrandingPanel';
import { AdminContentEditor } from './AdminContentEditor';
import { AdminEventModal } from './AdminEventModal';
import { AdminLayoutCursorPanel } from './AdminLayoutCursorPanel';
import { AdminSeoPanel } from './AdminSeoPanel';

type AdminTab =
  | 'overview'
  | 'events'
  | 'inquiries'
  | 'content'
  | 'layout'
  | 'branding'
  | 'seo'
  | 'account';

interface AdminDashboardProps {
  token: string;
  username?: string;
  onSessionExpired: (message: string) => void;
  onSessionRefreshed: (nextSession: AdminSession) => void;
  onCredentialsReset: (message: string) => void;
  onSettingsUpdated?: (settings: SiteSettings) => void;
  onLogout: () => void;
  onBackToSite: () => void;
}

const TAB_LABELS: Record<AdminTab, string> = {
  overview: 'Ringkasan',
  events: 'Proyek Event',
  inquiries: 'Inquiry Klien',
  content: 'Konten Halaman',
  layout: 'Layout & Kursor',
  branding: 'Branding & Footer',
  seo: 'Pengaturan SEO',
  account: 'Akun & Keamanan',
};

const INQUIRY_STATUS_COLOR: Record<InquiryStatus, string> = {
  new: 'text-[#B5F71E]',
  reviewed: 'text-[#E6E8E6]',
  proposal_sent: 'text-[#F5C451]',
  closed: 'text-[#7A7F7C]',
};

function formatDateTimeId(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function AdminDashboard({
  token,
  username,
  onSessionExpired,
  onSessionRefreshed,
  onCredentialsReset,
  onSettingsUpdated,
  onLogout,
  onBackToSite,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [events, setEvents] = useState<AdminEventRecord[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [accountInfo, setAccountInfo] = useState<AdminAccountInfo | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Events filters & modal
  const [eventSearch, setEventSearch] = useState('');
  const [eventCategoryFilter, setEventCategoryFilter] = useState<AdminEventCategory | 'all'>('all');
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<AdminEventRecord | null>(null);
  const [isSavingEvent, setIsSavingEvent] = useState(false);
  const [eventFieldErrors, setEventFieldErrors] = useState<Record<string, string>>({});
  const [eventFormError, setEventFormError] = useState<string | null>(null);
  const [pendingDeleteEventId, setPendingDeleteEventId] = useState<string | null>(null);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);

  // Inquiries filters & detail
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<InquiryStatus | 'all'>('all');
  const [selectedInquiryRef, setSelectedInquiryRef] = useState<string | null>(null);
  const [pendingDeleteInquiryRef, setPendingDeleteInquiryRef] = useState<string | null>(null);
  const [busyInquiryRef, setBusyInquiryRef] = useState<string | null>(null);

  const onSessionExpiredRef = useRef(onSessionExpired);
  const onSettingsUpdatedRef = useRef(onSettingsUpdated);

  useEffect(() => {
    onSessionExpiredRef.current = onSessionExpired;
  }, [onSessionExpired]);

  useEffect(() => {
    onSettingsUpdatedRef.current = onSettingsUpdated;
  }, [onSettingsUpdated]);

  const handleApiError = useCallback((err: unknown, fallbackMessage: string) => {
    if (err instanceof AdminApiError && err.statusCode === 401) {
      onSessionExpiredRef.current(err.message);
      return;
    }
    const message = err instanceof Error ? err.message : fallbackMessage;
    setBanner({ type: 'error', text: message });
  }, []);

  const loadAllData = useCallback(
    async (silent = false) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const results = await Promise.allSettled([
          fetchAdminOverview(token),
          fetchAdminEvents(token),
          fetchAdminInquiries(token, 'all'),
          fetchAdminSettings(token),
          fetchAdminAccount(token),
        ]);

        // Check for expired session first
        for (const result of results) {
          if (
            result.status === 'rejected' &&
            result.reason instanceof AdminApiError &&
            result.reason.statusCode === 401
          ) {
            onSessionExpiredRef.current(result.reason.message);
            return;
          }
        }

        const [overviewRes, eventsRes, inquiriesRes, settingsRes, accountRes] = results;
        const errors: string[] = [];

        if (overviewRes.status === 'fulfilled') {
          setOverview(overviewRes.value);
        } else {
          errors.push('ringkasan');
        }

        if (eventsRes.status === 'fulfilled') {
          setEvents(eventsRes.value);
        } else {
          errors.push('proyek event');
        }

        if (inquiriesRes.status === 'fulfilled') {
          setInquiries(inquiriesRes.value);
        } else {
          errors.push('inquiry klien');
        }

        if (settingsRes.status === 'fulfilled') {
          setSiteSettings(settingsRes.value);
          onSettingsUpdatedRef.current?.(settingsRes.value);
        } else {
          errors.push('pengaturan situs');
        }

        if (accountRes.status === 'fulfilled') {
          setAccountInfo(accountRes.value);
        }

        if (errors.length > 0) {
          setBanner({
            type: 'error',
            text: `Sebagian data gagal dimuat (${errors.join(', ')}). Klik Muat Ulang untuk mencoba kembali.`,
          });
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [token],
  );

  const handleSaveSiteSettings = async (nextSettings: SiteSettings, successText: string) => {
    setIsSavingSettings(true);
    try {
      const saved = await saveAdminSettings(token, nextSettings);
      setSiteSettings(saved);
      onSettingsUpdatedRef.current?.(saved);
      setBanner({ type: 'success', text: successText });
    } catch (err) {
      handleApiError(err, 'Gagal menyimpan pengaturan website.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  useEffect(() => {
    loadAllData(false);
  }, [loadAllData]);

  useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => setBanner(null), 5000);
    return () => window.clearTimeout(timer);
  }, [banner]);

  // Filtered lists
  const filteredEvents = useMemo(() => {
    const query = eventSearch.trim().toLowerCase();
    return events.filter((item) => {
      if (eventCategoryFilter !== 'all' && item.category !== eventCategoryFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.client.toLowerCase().includes(query) ||
        item.venue.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.year.includes(query)
      );
    });
  }, [events, eventSearch, eventCategoryFilter]);

  const filteredInquiries = useMemo(() => {
    const query = inquirySearch.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (inquiryStatusFilter !== 'all' && item.status !== inquiryStatusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.referenceId.toLowerCase().includes(query) ||
        item.name.toLowerCase().includes(query) ||
        item.company.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        item.eventType.toLowerCase().includes(query)
      );
    });
  }, [inquiries, inquirySearch, inquiryStatusFilter]);

  const selectedInquiry = useMemo(
    () => inquiries.find((item) => item.referenceId === selectedInquiryRef) ?? null,
    [inquiries, selectedInquiryRef],
  );

  // Event modal handlers
  const openCreateEventModal = () => {
    setEditingEvent(null);
    setEventFieldErrors({});
    setEventFormError(null);
    setIsEventModalOpen(true);
  };

  const openEditEventModal = (item: AdminEventRecord) => {
    setEditingEvent(item);
    setEventFieldErrors({});
    setEventFormError(null);
    setIsEventModalOpen(true);
  };

  const handleSaveEvent = async (payload: AdminEventInput, editingId?: string) => {
    setIsSavingEvent(true);
    setEventFieldErrors({});
    setEventFormError(null);

    try {
      if (editingId) {
        await updateAdminEvent(token, editingId, payload);
        setBanner({ type: 'success', text: `Proyek "${payload.title}" berhasil diperbarui.` });
      } else {
        await createAdminEvent(token, payload);
        setBanner({ type: 'success', text: `Proyek "${payload.title}" berhasil ditambahkan.` });
      }
      setIsEventModalOpen(false);
      setEditingEvent(null);
      await loadAllData(true);
    } catch (err) {
      if (err instanceof AdminApiError && err.statusCode === 401) {
        onSessionExpired(err.message);
        return;
      }
      if (err instanceof AdminApiError) {
        setEventFormError(err.message);
        if (err.validationErrors) {
          setEventFieldErrors(err.validationErrors);
        }
      } else {
        setEventFormError('Gagal menyimpan data proyek.');
      }
    } finally {
      setIsSavingEvent(false);
    }
  };

  const handleQuickTogglePublish = async (item: AdminEventRecord) => {
    setBusyEventId(item.id);
    try {
      await updateAdminEvent(token, item.id, {
        slug: item.slug,
        title: item.title,
        client: item.client,
        category: item.category,
        year: item.year,
        location: item.location,
        venue: item.venue,
        attendees: item.attendees,
        imageUrl: item.imageUrl,
        imageAlt: item.imageAlt,
        summary: item.summary,
        challenge: item.challenge,
        solution: item.solution,
        deliverables: item.deliverables,
        metrics: item.metrics,
        featured: item.featured,
        isPublished: !item.isPublished,
        sortOrder: item.sortOrder,
      });
      setBanner({
        type: 'success',
        text: item.isPublished
          ? `"${item.title}" dipindahkan ke draf.`
          : `"${item.title}" kini tayang di website.`,
      });
      await loadAllData(true);
    } catch (err) {
      handleApiError(err, 'Gagal mengubah status tayang proyek.');
    } finally {
      setBusyEventId(null);
    }
  };

  const handleDeleteEvent = async (id: string, title: string) => {
    setBusyEventId(id);
    try {
      await deleteAdminEvent(token, id);
      setPendingDeleteEventId(null);
      setBanner({ type: 'success', text: `Proyek "${title}" berhasil dihapus.` });
      await loadAllData(true);
    } catch (err) {
      handleApiError(err, 'Gagal menghapus proyek.');
    } finally {
      setBusyEventId(null);
    }
  };

  // Inquiry handlers
  const handleStatusChange = async (referenceId: string, nextStatus: InquiryStatus) => {
    setBusyInquiryRef(referenceId);
    try {
      await updateAdminInquiryStatus(token, referenceId, nextStatus);
      setBanner({
        type: 'success',
        text: `Status inquiry ${referenceId} diperbarui menjadi ${INQUIRY_STATUS_LABELS[nextStatus]}.`,
      });
      await loadAllData(true);
    } catch (err) {
      handleApiError(err, 'Gagal memperbarui status inquiry.');
    } finally {
      setBusyInquiryRef(null);
    }
  };

  const handleDeleteInquiry = async (referenceId: string) => {
    setBusyInquiryRef(referenceId);
    try {
      await deleteAdminInquiry(token, referenceId);
      setPendingDeleteInquiryRef(null);
      if (selectedInquiryRef === referenceId) {
        setSelectedInquiryRef(null);
      }
      setBanner({ type: 'success', text: `Inquiry ${referenceId} berhasil dihapus.` });
      await loadAllData(true);
    } catch (err) {
      handleApiError(err, 'Gagal menghapus inquiry.');
    } finally {
      setBusyInquiryRef(null);
    }
  };

  const unreadCount = overview?.newInquiries ?? 0;

  return (
    <div className="min-h-screen bg-[#080909] text-[#F4F5F4] lg:grid lg:grid-cols-[248px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-white/[0.08] bg-[#0B0D0C] lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="border-b border-white/[0.08] px-6 py-5">
            <p className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
              Control Room
            </p>
            <p className="mt-1 font-display text-sm tracking-tight text-[#F4F5F4]">
              Sinnay Admin
            </p>
            {username || accountInfo?.username ? (
              <p className="mt-1 font-mono text-[10px] text-[#7E8380]">
                @{accountInfo?.username ?? username}
              </p>
            ) : null}
          </div>

          <nav aria-label="Navigasi Admin" className="space-y-4 p-3">
            <div className="space-y-1">
              <p className="px-3.5 pb-1 font-mono text-[9px] tracking-widest text-[#666B68] uppercase">
                Operasional
              </p>
              {(
                [
                  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
                  { id: 'events', label: 'Proyek Event', icon: FolderKanban },
                  { id: 'inquiries', label: 'Inquiry Klien', icon: Inbox },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`flex w-full min-h-[40px] items-center justify-between px-3.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#B5F71E] text-[#080909]'
                        : 'text-[#A4A8A5] hover:bg-white/[0.04] hover:text-[#F4F5F4]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </span>
                    {id === 'inquiries' && unreadCount > 0 ? (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-[#080909]' : 'text-[#B5F71E]'
                        }`}
                      >
                        {unreadCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1 border-t border-white/[0.06] pt-3">
              <p className="px-3.5 pb-1 font-mono text-[9px] tracking-widest text-[#666B68] uppercase">
                Website & Pengaturan
              </p>
              {(
                [
                  { id: 'content', label: 'Konten Halaman', icon: FileEdit },
                  { id: 'layout', label: 'Layout & Kursor', icon: LayoutTemplate },
                  { id: 'branding', label: 'Branding & Footer', icon: Palette },
                  { id: 'seo', label: 'Pengaturan SEO', icon: Globe },
                  { id: 'account', label: 'Akun & Keamanan', icon: ShieldCheck },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`flex w-full min-h-[40px] items-center gap-2.5 px-3.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#B5F71E] text-[#080909]'
                        : 'text-[#A4A8A5] hover:bg-white/[0.04] hover:text-[#F4F5F4]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        <div className="space-y-1 border-t border-white/[0.08] p-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex w-full min-h-[40px] items-center gap-2.5 px-3.5 text-xs text-[#9A9E9B] transition-colors hover:bg-white/[0.04] hover:text-[#F4F5F4]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Lihat Website Publik</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full min-h-[40px] items-center gap-2.5 px-3.5 text-xs text-[#9A9E9B] transition-colors hover:bg-white/[0.04] hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-h-screen flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#080909]/95 px-5 py-4 backdrop-blur-xs sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-widest text-[#7E8380] uppercase">
                Sinnay Admin / {TAB_LABELS[activeTab]}
              </p>
              <h1 className="mt-0.5 font-display text-lg tracking-tight text-[#F4F5F4]">
                {TAB_LABELS[activeTab]}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => loadAllData(true)}
                disabled={isRefreshing}
                aria-label="Muat ulang data"
                className="inline-flex min-h-[40px] items-center gap-2 border border-white/[0.12] bg-[#111312] px-3.5 text-xs text-[#C6CAC7] transition-colors hover:border-[#B5F71E] hover:text-[#F4F5F4] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Muat Ulang</span>
              </button>

              <button
                type="button"
                onClick={openCreateEventModal}
                className="inline-flex min-h-[40px] items-center gap-2 bg-[#B5F71E] px-4 text-xs font-semibold tracking-wide text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d]"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Proyek</span>
              </button>
            </div>
          </div>

          {/* Mobile Tab Bar */}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3 lg:hidden">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  'overview',
                  'events',
                  'inquiries',
                  'content',
                  'layout',
                  'branding',
                  'seo',
                  'account',
                ] as const
              ).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`min-h-[34px] px-3 font-mono text-[11px] whitespace-nowrap uppercase ${
                    activeTab === tab
                      ? 'bg-[#B5F71E] text-[#080909]'
                      : 'border border-white/[0.1] text-[#9A9E9B]'
                  }`}
                >
                  {TAB_LABELS[tab]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onBackToSite}
                aria-label="Lihat Website"
                className="inline-flex h-[34px] w-[34px] items-center justify-center border border-white/[0.1] text-[#9A9E9B]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Keluar"
                className="inline-flex h-[34px] w-[34px] items-center justify-center border border-white/[0.1] text-[#9A9E9B]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Feedback Banner */}
        {banner ? (
          <div className="px-5 pt-4 sm:px-8">
            <div
              role="status"
              className={`flex items-center justify-between border px-4 py-2.5 text-xs ${
                banner.type === 'success'
                  ? 'border-[#B5F71E]/35 bg-[#B5F71E]/10 text-[#E5FFAD]'
                  : 'border-red-500/35 bg-red-500/10 text-red-200'
              }`}
            >
              <span>{banner.text}</span>
              <button
                type="button"
                onClick={() => setBanner(null)}
                aria-label="Tutup notifikasi"
                className="ml-4 text-current opacity-70 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : null}

        {/* Content Viewport */}
        <main className="flex-1 px-5 py-6 sm:px-8">
          {isLoading ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-28 animate-pulse border border-white/[0.08] bg-[#111312]"
                  />
                ))}
              </div>
              <div className="h-64 animate-pulse border border-white/[0.08] bg-[#111312]" />
            </div>
          ) : null}

          {/* TAB 1: RINGKASAN */}
          {!isLoading && activeTab === 'overview' ? (
            <div className="space-y-8">
              {/* 4-column KPI Strip */}
              <section aria-label="Ringkasan Metrik" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="border border-white/[0.09] bg-[#0F1110] p-5">
                  <p className="font-mono text-[10px] tracking-widest text-[#8B908C] uppercase">
                    Total Proyek
                  </p>
                  <p className="mt-3 font-display text-3xl text-[#F4F5F4] tabular-nums">
                    {overview?.totalEvents ?? events.length}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#8B908C] tabular-nums">
                    {overview?.featuredEvents ?? 0} proyek sorotan utama
                  </p>
                </div>

                <div className="border border-white/[0.09] bg-[#0F1110] p-5">
                  <p className="font-mono text-[10px] tracking-widest text-[#8B908C] uppercase">
                    Proyek Tayang
                  </p>
                  <p className="mt-3 font-display text-3xl text-[#B5F71E] tabular-nums">
                    {overview?.publishedEvents ?? 0}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#8B908C] tabular-nums">
                    {overview?.draftEvents ?? 0} tersimpan sebagai draf
                  </p>
                </div>

                <div className="border border-white/[0.09] bg-[#0F1110] p-5">
                  <p className="font-mono text-[10px] tracking-widest text-[#8B908C] uppercase">
                    Total Inquiry
                  </p>
                  <p className="mt-3 font-display text-3xl text-[#F4F5F4] tabular-nums">
                    {overview?.totalInquiries ?? inquiries.length}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#8B908C] tabular-nums">
                    {overview?.proposalSentInquiries ?? 0} proposal terkirim
                  </p>
                </div>

                <div className="border border-white/[0.09] bg-[#0F1110] p-5">
                  <p className="font-mono text-[10px] tracking-widest text-[#8B908C] uppercase">
                    Inquiry Baru
                  </p>
                  <p className="mt-3 font-display text-3xl text-[#B5F71E] tabular-nums">
                    {overview?.newInquiries ?? 0}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#8B908C]">
                    Menunggu tindak lanjut tim
                  </p>
                </div>
              </section>

              {/* Recent Inquiries + Featured Projects */}
              <div className="grid gap-6 xl:grid-cols-12">
                <section className="border border-white/[0.09] bg-[#0F1110] xl:col-span-7">
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                    <h2 className="font-display text-sm text-[#F4F5F4]">Inquiry Klien Terbaru</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inquiries')}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-[#B5F71E] uppercase hover:underline"
                    >
                      <span>Lihat Semua</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>

                  {inquiries.length === 0 ? (
                    <div className="px-5 py-12 text-center">
                      <p className="text-sm text-[#C6CAC7]">Belum ada inquiry klien yang masuk.</p>
                      <p className="mt-1 text-xs text-[#7E8380]">
                        Brief baru yang dikirim melalui formulir kontak website akan muncul otomatis
                        di sini.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/[0.06]">
                      {inquiries.slice(0, 5).map((item) => (
                        <button
                          key={item.referenceId}
                          type="button"
                          onClick={() => {
                            setSelectedInquiryRef(item.referenceId);
                            setActiveTab('inquiries');
                          }}
                          className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-white/[0.03]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#F4F5F4]">
                              {item.company}{' '}
                              <span className="font-normal text-[#8B908C]">· {item.name}</span>
                            </p>
                            <p className="mt-0.5 truncate font-mono text-[11px] text-[#7E8380]">
                              {item.referenceId} · {item.eventType} · {item.budgetRange}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 font-mono text-[11px] uppercase ${INQUIRY_STATUS_COLOR[item.status]}`}
                          >
                            {INQUIRY_STATUS_LABELS[item.status]}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                <section className="border border-white/[0.09] bg-[#0F1110] xl:col-span-5">
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                    <h2 className="font-display text-sm text-[#F4F5F4]">Katalog Portofolio</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('events')}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-[#B5F71E] uppercase hover:underline"
                    >
                      <span>Kelola</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="divide-y divide-white/[0.06]">
                    {events.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-5 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-10 w-14 shrink-0 overflow-hidden border border-white/[0.08]">
                            <SafeMedia
                              src={item.imageUrl}
                              alt={item.imageAlt}
                              fallbackTitle={item.title}
                              className="h-full w-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[#F4F5F4]">
                              {item.title}
                            </p>
                            <p className="truncate font-mono text-[10px] text-[#7E8380]">
                              {item.categoryLabel} · {item.year}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => openEditEventModal(item)}
                          className="shrink-0 font-mono text-[10px] text-[#9A9E9B] uppercase transition-colors hover:text-[#B5F71E]"
                        >
                          Edit
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          ) : null}

          {/* TAB 2: PROYEK EVENT */}
          {!isLoading && activeTab === 'events' ? (
            <div className="space-y-5">
              {/* Filter Bar */}
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E7370]" />
                  <input
                    type="search"
                    value={eventSearch}
                    onChange={(e) => setEventSearch(e.target.value)}
                    placeholder="Cari judul, klien, venue, tahun..."
                    className="w-full min-h-[40px] border border-white/[0.12] bg-[#0F1110] pr-3 pl-10 text-xs text-[#F4F5F4] placeholder:text-[#6E7370] focus:border-[#B5F71E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEventCategoryFilter('all')}
                    className={`min-h-[36px] border px-3 font-mono text-[10px] uppercase transition-colors ${
                      eventCategoryFilter === 'all'
                        ? 'border-[#B5F71E] bg-[#B5F71E]/15 text-[#B5F71E]'
                        : 'border-white/[0.1] bg-[#0F1110] text-[#9A9E9B] hover:text-[#F4F5F4]'
                    }`}
                  >
                    Semua ({events.length})
                  </button>
                  {ADMIN_EVENT_CATEGORY_OPTIONS.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setEventCategoryFilter(cat.id)}
                      className={`min-h-[36px] border px-3 font-mono text-[10px] uppercase transition-colors ${
                        eventCategoryFilter === cat.id
                          ? 'border-[#B5F71E] bg-[#B5F71E]/15 text-[#B5F71E]'
                          : 'border-white/[0.1] bg-[#0F1110] text-[#9A9E9B] hover:text-[#F4F5F4]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Events Table */}
              {filteredEvents.length === 0 ? (
                <div className="border border-white/[0.09] bg-[#0F1110] px-6 py-16 text-center">
                  <p className="font-display text-sm text-[#F4F5F4]">
                    Tidak ada proyek yang sesuai filter
                  </p>
                  <p className="mt-1.5 text-xs text-[#8B908C]">
                    Ubah kata kunci pencarian atau tambahkan proyek event baru ke portofolio.
                  </p>
                  <button
                    type="button"
                    onClick={openCreateEventModal}
                    className="mt-5 inline-flex min-h-[40px] items-center gap-2 bg-[#B5F71E] px-5 text-xs font-semibold text-[#080909] uppercase"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Proyek Baru
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-white/[0.09] bg-[#0F1110]">
                  <table className="w-full min-w-[780px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/[0.08] font-mono text-[10px] tracking-wider text-[#7E8380] uppercase">
                        <th className="px-4 py-3 font-medium">Proyek & Venue</th>
                        <th className="px-4 py-3 font-medium">Kategori & Klien</th>
                        <th className="px-4 py-3 font-medium">Tahun</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 text-right font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-xs">
                      {filteredEvents.map((item) => {
                        const isConfirmingDelete = pendingDeleteEventId === item.id;
                        const isBusy = busyEventId === item.id;
                        return (
                          <tr
                            key={item.id}
                            className="transition-colors hover:bg-white/[0.02]"
                          >
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-3.5">
                                <div className="h-11 w-16 shrink-0 overflow-hidden border border-white/[0.08]">
                                  <SafeMedia
                                    src={item.imageUrl}
                                    alt={item.imageAlt}
                                    fallbackTitle={item.title}
                                    className="h-full w-full"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <p className="truncate text-sm font-medium text-[#F4F5F4]">
                                      {item.title}
                                    </p>
                                    {item.featured ? (
                                      <Star
                                        aria-label="Proyek Sorotan"
                                        className="h-3.5 w-3.5 shrink-0 fill-[#B5F71E] text-[#B5F71E]"
                                      />
                                    ) : null}
                                  </div>
                                  <p className="mt-0.5 truncate text-[11px] text-[#8B908C]">
                                    {item.venue} · {item.location}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3.5">
                              <p className="text-xs text-[#E0E2E0]">{item.categoryLabel}</p>
                              <p className="mt-0.5 text-[11px] text-[#8B908C]">{item.client}</p>
                            </td>

                            <td className="px-4 py-3.5 font-mono text-xs text-[#C6CAC7] tabular-nums">
                              {item.year}
                            </td>

                            <td className="px-4 py-3.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleQuickTogglePublish(item)}
                                title="Klik untuk mengganti status tayang"
                                className={`font-mono text-[11px] uppercase underline-offset-4 hover:underline disabled:opacity-50 ${
                                  item.isPublished ? 'text-[#B5F71E]' : 'text-[#8B908C]'
                                }`}
                              >
                                {item.isPublished ? 'Tayang' : 'Draf'}
                              </button>
                            </td>

                            <td className="px-4 py-3.5 text-right">
                              {isConfirmingDelete ? (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleDeleteEvent(item.id, item.title)}
                                    className="inline-flex min-h-[32px] items-center gap-1 border border-red-500/50 bg-red-500/15 px-2.5 font-mono text-[10px] text-red-200 uppercase hover:bg-red-500/25"
                                  >
                                    <Check className="h-3 w-3" />
                                    Hapus
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => setPendingDeleteEventId(null)}
                                    className="min-h-[32px] border border-white/15 px-2.5 font-mono text-[10px] text-[#9A9E9B] uppercase hover:text-[#F4F5F4]"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openEditEventModal(item)}
                                    className="inline-flex h-8 w-8 items-center justify-center border border-white/[0.1] text-[#C6CAC7] transition-colors hover:border-[#B5F71E] hover:text-[#B5F71E]"
                                    aria-label={`Edit ${item.title}`}
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPendingDeleteEventId(item.id)}
                                    className="inline-flex h-8 w-8 items-center justify-center border border-white/[0.1] text-[#8B908C] transition-colors hover:border-red-500/50 hover:text-red-300"
                                    aria-label={`Hapus ${item.title}`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}

          {/* TAB 3: INQUIRY KLIEN */}
          {!isLoading && activeTab === 'inquiries' ? (
            <div className="space-y-5">
              {/* Filter Bar */}
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E7370]" />
                  <input
                    type="search"
                    value={inquirySearch}
                    onChange={(e) => setInquirySearch(e.target.value)}
                    placeholder="Cari referensi, nama, perusahaan, email..."
                    className="w-full min-h-[40px] border border-white/[0.12] bg-[#0F1110] pr-3 pl-10 text-xs text-[#F4F5F4] placeholder:text-[#6E7370] focus:border-[#B5F71E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: `Semua (${inquiries.length})` },
                      { id: 'new', label: 'Baru' },
                      { id: 'reviewed', label: 'Ditinjau' },
                      { id: 'proposal_sent', label: 'Proposal Terkirim' },
                      { id: 'closed', label: 'Selesai' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setInquiryStatusFilter(opt.id)}
                      className={`min-h-[36px] border px-3 font-mono text-[10px] uppercase transition-colors ${
                        inquiryStatusFilter === opt.id
                          ? 'border-[#B5F71E] bg-[#B5F71E]/15 text-[#B5F71E]'
                          : 'border-white/[0.1] bg-[#0F1110] text-[#9A9E9B] hover:text-[#F4F5F4]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredInquiries.length === 0 ? (
                <div className="border border-white/[0.09] bg-[#0F1110] px-6 py-16 text-center">
                  <p className="font-display text-sm text-[#F4F5F4]">
                    {inquiries.length === 0
                      ? 'Belum ada inquiry klien'
                      : 'Tidak ada inquiry yang sesuai filter'}
                  </p>
                  <p className="mt-1.5 text-xs text-[#8B908C]">
                    {inquiries.length === 0
                      ? 'Setiap brief proyek yang dikirim dari halaman utama akan tercatat otomatis di sini.'
                      : 'Coba ubah filter status atau kata kunci pencarian.'}
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 xl:grid-cols-12">
                  {/* List */}
                  <div
                    className={`overflow-x-auto border border-white/[0.09] bg-[#0F1110] ${
                      selectedInquiry ? 'xl:col-span-7' : 'xl:col-span-12'
                    }`}
                  >
                    <table className="w-full min-w-[640px] border-collapse text-left">
                      <thead>
                        <tr className="border-b border-white/[0.08] font-mono text-[10px] tracking-wider text-[#7E8380] uppercase">
                          <th className="px-4 py-3 font-medium">Referensi & Tanggal</th>
                          <th className="px-4 py-3 font-medium">Klien & Perusahaan</th>
                          <th className="px-4 py-3 font-medium">Jenis Event & Estimasi</th>
                          <th className="px-4 py-3 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] text-xs">
                        {filteredInquiries.map((item) => {
                          const isSelected = selectedInquiryRef === item.referenceId;
                          return (
                            <tr
                              key={item.referenceId}
                              onClick={() => setSelectedInquiryRef(item.referenceId)}
                              className={`cursor-pointer transition-colors ${
                                isSelected ? 'bg-[#B5F71E]/[0.07]' : 'hover:bg-white/[0.025]'
                              }`}
                            >
                              <td className="px-4 py-3.5 font-mono">
                                <p className="text-[11px] text-[#F4F5F4]">{item.referenceId}</p>
                                <p className="mt-0.5 text-[10px] text-[#7E8380] tabular-nums">
                                  {formatDateTimeId(item.receivedAt)}
                                </p>
                              </td>
                              <td className="px-4 py-3.5">
                                <p className="font-medium text-[#F4F5F4]">{item.company}</p>
                                <p className="mt-0.5 text-[11px] text-[#8B908C]">
                                  {item.name} · {item.email}
                                </p>
                              </td>
                              <td className="px-4 py-3.5">
                                <p className="text-[#E0E2E0]">{item.eventType}</p>
                                <p className="mt-0.5 font-mono text-[10px] text-[#8B908C]">
                                  {item.budgetRange}
                                </p>
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={`font-mono text-[11px] uppercase ${INQUIRY_STATUS_COLOR[item.status]}`}
                                >
                                  {INQUIRY_STATUS_LABELS[item.status]}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Detail Panel */}
                  {selectedInquiry ? (
                    <aside className="border border-white/[0.09] bg-[#0F1110] p-6 xl:col-span-5">
                      <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                        <div>
                          <p className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
                            {selectedInquiry.referenceId}
                          </p>
                          <h2 className="mt-1 font-display text-base text-[#F4F5F4]">
                            {selectedInquiry.company}
                          </h2>
                          <p className="mt-0.5 text-xs text-[#9A9E9B]">{selectedInquiry.name}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedInquiryRef(null)}
                          aria-label="Tutup detail inquiry"
                          className="inline-flex h-8 w-8 items-center justify-center border border-white/15 text-[#9A9E9B] hover:text-[#F4F5F4]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-5 space-y-4 text-xs">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="font-mono text-[10px] text-[#7E8380] uppercase">
                              Kategori Event
                            </p>
                            <p className="mt-1 text-[#F4F5F4]">{selectedInquiry.eventType}</p>
                          </div>
                          <div>
                            <p className="font-mono text-[10px] text-[#7E8380] uppercase">
                              Estimasi Anggaran
                            </p>
                            <p className="mt-1 font-mono text-[#F4F5F4]">
                              {selectedInquiry.budgetRange}
                            </p>
                          </div>
                          <div>
                            <p className="font-mono text-[10px] text-[#7E8380] uppercase">
                              Target Tanggal
                            </p>
                            <p className="mt-1 flex items-center gap-1.5 font-mono text-[#C6CAC7]">
                              <Calendar className="h-3.5 w-3.5 text-[#7E8380]" />
                              {selectedInquiry.targetDate || 'Belum ditentukan'}
                            </p>
                          </div>
                          <div>
                            <p className="font-mono text-[10px] text-[#7E8380] uppercase">
                              Diterima
                            </p>
                            <p className="mt-1 font-mono text-[#C6CAC7] tabular-nums">
                              {formatDateTimeId(selectedInquiry.receivedAt)}
                            </p>
                          </div>
                        </div>

                        <div className="border-t border-white/[0.08] pt-4">
                          <p className="font-mono text-[10px] text-[#7E8380] uppercase">
                            Ringkasan Brief Klien
                          </p>
                          <p className="mt-2 leading-relaxed whitespace-pre-wrap text-[#E0E2E0]">
                            {selectedInquiry.message}
                          </p>
                        </div>

                        <div className="space-y-2 border-t border-white/[0.08] pt-4">
                          <label
                            htmlFor="inquiry-status-select"
                            className="block font-mono text-[10px] text-[#7E8380] uppercase"
                          >
                            Perbarui Status Tindak Lanjut
                          </label>
                          <select
                            id="inquiry-status-select"
                            value={selectedInquiry.status}
                            disabled={busyInquiryRef === selectedInquiry.referenceId}
                            onChange={(e) =>
                              handleStatusChange(
                                selectedInquiry.referenceId,
                                e.target.value as InquiryStatus,
                              )
                            }
                            className="w-full min-h-[40px] border border-white/[0.15] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                          >
                            <option value="new">Baru</option>
                            <option value="reviewed">Ditinjau</option>
                            <option value="proposal_sent">Proposal Terkirim</option>
                            <option value="closed">Selesai</option>
                          </select>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                          <a
                            href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                              `Tindak Lanjut Brief ${selectedInquiry.referenceId} - Sinnay Event Creation`,
                            )}`}
                            className="inline-flex min-h-[38px] items-center gap-2 border border-[#B5F71E]/50 bg-[#B5F71E]/10 px-4 font-mono text-[11px] text-[#B5F71E] uppercase transition-colors hover:bg-[#B5F71E] hover:text-[#080909]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            Balas via Email
                          </a>

                          {pendingDeleteInquiryRef === selectedInquiry.referenceId ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busyInquiryRef === selectedInquiry.referenceId}
                                onClick={() => handleDeleteInquiry(selectedInquiry.referenceId)}
                                className="min-h-[34px] border border-red-500/50 bg-red-500/15 px-3 font-mono text-[10px] text-red-200 uppercase"
                              >
                                Konfirmasi Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteInquiryRef(null)}
                                className="min-h-[34px] border border-white/15 px-3 font-mono text-[10px] text-[#9A9E9B] uppercase"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDeleteInquiryRef(selectedInquiry.referenceId)
                              }
                              className="inline-flex min-h-[34px] items-center gap-1.5 font-mono text-[10px] text-[#8B908C] uppercase transition-colors hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus Inquiry
                            </button>
                          )}
                        </div>
                      </div>
                    </aside>
                  ) : null}
                </div>
              )}
            </div>
          ) : null}

          {/* TAB 4: KONTEN HALAMAN */}
          {!isLoading && activeTab === 'content' ? (
            <AdminContentEditor
              settings={siteSettings}
              isSaving={isSavingSettings}
              onSave={(next) =>
                handleSaveSiteSettings(next, 'Konten halaman website berhasil diperbarui.')
              }
            />
          ) : null}

          {/* TAB 5: LAYOUT & KURSOR */}
          {!isLoading && activeTab === 'layout' ? (
            <AdminLayoutCursorPanel
              settings={siteSettings}
              isSaving={isSavingSettings}
              onSave={(next) =>
                handleSaveSiteSettings(
                  next,
                  'Konsep layout dan animasi kursor berhasil diterapkan.',
                )
              }
            />
          ) : null}

          {/* TAB 6: BRANDING & FOOTER */}
          {!isLoading && activeTab === 'branding' ? (
            <AdminBrandingPanel
              settings={siteSettings}
              isSaving={isSavingSettings}
              onSave={(next) =>
                handleSaveSiteSettings(
                  next,
                  'Logo, judul, favicon, dan footer berhasil diperbarui.',
                )
              }
            />
          ) : null}

          {/* TAB 7: PENGATURAN SEO */}
          {!isLoading && activeTab === 'seo' ? (
            <AdminSeoPanel
              settings={siteSettings}
              isSaving={isSavingSettings}
              onSave={(next) =>
                handleSaveSiteSettings(next, 'Pengaturan SEO & Schema.org berhasil disimpan.')
              }
            />
          ) : null}

          {/* TAB 8: AKUN & KEAMANAN */}
          {!isLoading && activeTab === 'account' ? (
            <AdminAccountPanel
              token={token}
              account={accountInfo}
              onSessionRefreshed={(nextSession, message) => {
                onSessionRefreshed(nextSession);
                setAccountInfo((prev) =>
                  prev
                    ? {
                        ...prev,
                        username: nextSession.username ?? prev.username,
                        updatedAt: new Date().toISOString(),
                      }
                    : prev,
                );
                setBanner({ type: 'success', text: message });
              }}
              onCredentialsReset={onCredentialsReset}
              onSessionExpired={onSessionExpired}
            />
          ) : null}
        </main>
      </div>

      <AdminEventModal
        isOpen={isEventModalOpen}
        editingEvent={editingEvent}
        isSaving={isSavingEvent}
        fieldErrors={eventFieldErrors}
        formError={eventFormError}
        onClose={() => {
          if (!isSavingEvent) {
            setIsEventModalOpen(false);
            setEditingEvent(null);
          }
        }}
        onSave={handleSaveEvent}
      />
    </div>
  );
}
