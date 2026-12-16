import { useEffect, useState } from 'react';
import { Globe, Save, Sparkles } from 'lucide-react';
import { ADMIN_PRESET_IMAGES } from '../../types/admin';
import type { SiteBranding, SiteSettings } from '../../types/siteSettings';
import { resolveSafeImageSrc } from '../../ui/SafeMedia';

interface AdminBrandingPanelProps {
  settings: SiteSettings;
  isSaving: boolean;
  onSave: (next: SiteSettings) => Promise<void>;
}

const INPUT_CLASS =
  'w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] placeholder:text-[#666B68] focus:border-[#B5F71E] focus:outline-none';
const LABEL_CLASS = 'mb-1.5 block font-mono text-[10px] tracking-widest text-[#8B908C] uppercase';

export function AdminBrandingPanel({ settings, isSaving, onSave }: AdminBrandingPanelProps) {
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [logoFailed, setLogoFailed] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const branding = draft.branding;

  const updateBranding = <K extends keyof SiteBranding>(key: K, value: SiteBranding[K]) => {
    if (key === 'logoUrl') setLogoFailed(false);
    if (key === 'faviconUrl') setFaviconFailed(false);
    setDraft((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        [key]: value,
      },
    }));
  };

  const resolvedLogo = branding.logoUrl ? resolveSafeImageSrc(branding.logoUrl) : '';
  const resolvedFavicon = branding.faviconUrl ? resolveSafeImageSrc(branding.faviconUrl) : '';

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/[0.09] bg-[#0F1110] px-5 py-4">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
            Identitas Visual & Footer
          </p>
          <p className="mt-1 text-xs text-[#9A9E9B]">
            Ubah logo navbar, judul situs, ikon tab browser (favicon), serta teks dan credit footer.
          </p>
        </div>

        <button
          type="button"
          disabled={isSaving}
          onClick={() => onSave(draft)}
          className="inline-flex min-h-[40px] items-center gap-2 bg-[#B5F71E] px-5 text-xs font-semibold tracking-wide text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d] disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{isSaving ? 'Menyimpan...' : 'Simpan Branding'}</span>
        </button>
      </div>

      {/* Live Preview Strip: Browser Tab + Navbar Header */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Browser Tab Preview */}
        <div className="border border-white/[0.09] bg-[#0F1110] p-5">
          <p className="font-mono text-[10px] tracking-widest text-[#7E8380] uppercase">
            Pratinjau Tab Browser & Favicon
          </p>
          <div className="mt-3 overflow-hidden border border-white/[0.1] bg-[#141716]">
            <div className="flex items-center gap-2 border-b border-white/[0.08] bg-[#0B0D0C] px-3 pt-2">
              <div className="flex max-w-[260px] items-center gap-2 border-t border-r border-l border-white/[0.12] bg-[#141716] px-3 py-1.5">
                {resolvedFavicon && !faviconFailed ? (
                  <img
                    src={resolvedFavicon}
                    alt="Favicon"
                    referrerPolicy="no-referrer"
                    onError={() => setFaviconFailed(true)}
                    className="h-3.5 w-3.5 shrink-0 object-contain"
                  />
                ) : (
                  <Globe className="h-3.5 w-3.5 shrink-0 text-[#B5F71E]" />
                )}
                <span className="truncate text-[11px] text-[#E6E8E6]">
                  {draft.seo.metaTitle || branding.siteName || 'Sinnay Event Creation'}
                </span>
              </div>
            </div>
            <div className="px-3 py-2 font-mono text-[10px] text-[#7E8380]">
              https://sinnay.com
            </div>
          </div>
        </div>

        {/* Navbar Preview */}
        <div className="border border-white/[0.09] bg-[#0F1110] p-5">
          <p className="font-mono text-[10px] tracking-widest text-[#7E8380] uppercase">
            Pratinjau Header Navbar
          </p>
          <div className="mt-3 flex items-center justify-between border border-white/[0.1] bg-[#080909] px-4 py-3">
            <div className="flex items-center gap-2.5">
              {resolvedLogo && !logoFailed ? (
                <img
                  src={resolvedLogo}
                  alt={branding.navbarTitle || branding.siteName}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-7 w-auto max-w-[110px] object-contain"
                />
              ) : (
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#B5F71E] text-[#080909]">
                  <Sparkles className="h-3 w-3" />
                </span>
              )}
              <span className="text-xs font-medium text-[#F4F5F4]">
                {branding.navbarTitle || branding.siteName}
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#7E8380] uppercase">
              Tentang · Layanan · Karya
            </span>
          </div>
        </div>
      </div>

      {/* Form Sections */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Identity, Logo & Favicon */}
        <section className="space-y-4 border border-white/[0.09] bg-[#0F1110] p-5">
          <h2 className="border-b border-white/[0.08] pb-3 font-display text-sm text-[#F4F5F4]">
            Logo, Judul & Favicon
          </h2>

          <div>
            <label htmlFor="brand-site-name" className={LABEL_CLASS}>
              Nama Utama Situs (Site Name)
            </label>
            <input
              id="brand-site-name"
              type="text"
              value={branding.siteName}
              onChange={(e) => updateBranding('siteName', e.target.value)}
              placeholder="Sinnay Event Creation"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="brand-navbar-title" className={LABEL_CLASS}>
              Judul Teks di Navbar
            </label>
            <input
              id="brand-navbar-title"
              type="text"
              value={branding.navbarTitle}
              onChange={(e) => updateBranding('navbarTitle', e.target.value)}
              placeholder="Sinnay Event Creation"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="brand-logo-url" className={LABEL_CLASS}>
              URL Logo (PNG / SVG / WebP — Kosongkan untuk ikon bawaan)
            </label>
            <input
              id="brand-logo-url"
              type="text"
              value={branding.logoUrl}
              onChange={(e) => updateBranding('logoUrl', e.target.value)}
              placeholder="https://domainanda.com/logo.svg atau /assets/..."
              className={INPUT_CLASS}
            />
            <p className="mt-1.5 text-[11px] text-[#7E8380]">
              Gunakan URL HTTPS atau path lokal diawali <code className="text-[#C6CAC7]">/</code>.
            </p>
          </div>

          <div>
            <label htmlFor="brand-favicon-url" className={LABEL_CLASS}>
              URL Favicon Tab Browser (ICO / PNG / SVG)
            </label>
            <input
              id="brand-favicon-url"
              type="text"
              value={branding.faviconUrl}
              onChange={(e) => updateBranding('faviconUrl', e.target.value)}
              placeholder="https://domainanda.com/favicon.png"
              className={INPUT_CLASS}
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => updateBranding('faviconUrl', '')}
                className="border border-white/10 bg-[#080909] px-2.5 py-1 font-mono text-[10px] text-[#9A9E9B] uppercase hover:border-[#B5F71E] hover:text-[#B5F71E]"
              >
                Bawaan
              </button>
              {ADMIN_PRESET_IMAGES.slice(0, 3).map((preset) => (
                <button
                  key={preset.path}
                  type="button"
                  onClick={() => updateBranding('faviconUrl', preset.path)}
                  className="border border-white/10 bg-[#080909] px-2.5 py-1 font-mono text-[10px] text-[#9A9E9B] uppercase hover:border-[#B5F71E] hover:text-[#B5F71E]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Footer & Credit */}
        <section className="space-y-4 border border-white/[0.09] bg-[#0F1110] p-5">
          <h2 className="border-b border-white/[0.08] pb-3 font-display text-sm text-[#F4F5F4]">
            Footer & Credit Hak Cipta
          </h2>

          <div>
            <label htmlFor="brand-footer-wordmark" className={LABEL_CLASS}>
              Wordmark Besar di Footer
            </label>
            <input
              id="brand-footer-wordmark"
              type="text"
              value={branding.footerWordmark}
              onChange={(e) => updateBranding('footerWordmark', e.target.value)}
              placeholder="Sinnay Event Creation"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="brand-footer-tagline" className={LABEL_CLASS}>
              Tagline Singkat Footer
            </label>
            <textarea
              id="brand-footer-tagline"
              rows={3}
              value={branding.footerTagline}
              onChange={(e) => updateBranding('footerTagline', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs text-[#F4F5F4] placeholder:text-[#666B68] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="brand-footer-location" className={LABEL_CLASS}>
                Lokasi / Baris Identitas
              </label>
              <input
                id="brand-footer-location"
                type="text"
                value={branding.footerLocation}
                onChange={(e) => updateBranding('footerLocation', e.target.value)}
                placeholder="Event Organizer · Jakarta · Bali"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="brand-footer-email" className={LABEL_CLASS}>
                Email Kontak Footer
              </label>
              <input
                id="brand-footer-email"
                type="email"
                value={branding.footerEmail}
                onChange={(e) => updateBranding('footerEmail', e.target.value)}
                placeholder="hello@sinnayevent.id"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="brand-footer-credit" className={LABEL_CLASS}>
              Teks Credit / Hak Cipta Footer
            </label>
            <input
              id="brand-footer-credit"
              type="text"
              value={branding.footerCredit}
              onChange={(e) => updateBranding('footerCredit', e.target.value)}
              placeholder="© 2025 Sinnay Event Creation. Seluruh hak cipta dilindungi."
              className={INPUT_CLASS}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
