import { useEffect, useState } from 'react';
import { Save, Search } from 'lucide-react';
import { ADMIN_PRESET_IMAGES } from '../../types/admin';
import type { SiteSeo, SiteSettings } from '../../types/siteSettings';
import { SafeMedia } from '../../ui/SafeMedia';

interface AdminSeoPanelProps {
  settings: SiteSettings;
  isSaving: boolean;
  onSave: (next: SiteSettings) => Promise<void>;
}

const INPUT_CLASS =
  'w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] placeholder:text-[#666B68] focus:border-[#B5F71E] focus:outline-none';
const LABEL_CLASS = 'mb-1.5 block font-mono text-[10px] tracking-widest text-[#8B908C] uppercase';

function lengthStatus(len: number, min: number, max: number): { label: string; tone: string } {
  if (len === 0) return { label: 'Kosong', tone: 'text-red-300' };
  if (len < min) return { label: `${len} kar (terlalu singkat, ideal ${min}–${max})`, tone: 'text-[#F5C451]' };
  if (len > max) return { label: `${len} kar (terlalu panjang, ideal ${min}–${max})`, tone: 'text-[#F5C451]' };
  return { label: `${len} kar · Optimal (${min}–${max})`, tone: 'text-[#B5F71E]' };
}

export function AdminSeoPanel({ settings, isSaving, onSave }: AdminSeoPanelProps) {
  const [draft, setDraft] = useState<SiteSettings>(settings);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const seo = draft.seo;

  const updateSeo = <K extends keyof SiteSeo>(key: K, value: SiteSeo[K]) => {
    setDraft((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [key]: value,
      },
    }));
  };

  const titleMeter = lengthStatus(seo.metaTitle.trim().length, 30, 60);
  const descMeter = lengthStatus(seo.metaDescription.trim().length, 120, 160);
  const previewUrl = seo.canonicalUrl.trim() || 'https://sinnay.com';

  return (
    <div className="space-y-6">
      {/* Header Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/[0.09] bg-[#0F1110] px-5 py-4">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
            Search Engine Optimization & Schema.org
          </p>
          <p className="mt-1 text-xs text-[#9A9E9B]">
            Atur Meta Title, Deskripsi Google, OpenGraph media sosial, Twitter Card, dan data
            terstruktur JSON-LD secara langsung.
          </p>
        </div>

        <button
          type="button"
          disabled={isSaving}
          onClick={() => onSave(draft)}
          className="inline-flex min-h-[40px] items-center gap-2 bg-[#B5F71E] px-5 text-xs font-semibold tracking-wide text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d] disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{isSaving ? 'Menyimpan...' : 'Simpan Pengaturan SEO'}</span>
        </button>
      </div>

      {/* Live Google SERP Preview */}
      <section className="border border-white/[0.09] bg-[#0F1110] p-5">
        <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
          <Search className="h-3.5 w-3.5 text-[#B5F71E]" />
          <p className="font-mono text-[10px] tracking-widest text-[#8B908C] uppercase">
            Pratinjau Hasil Pencarian Google (SERP)
          </p>
        </div>
        <div className="mt-4 max-w-2xl bg-[#080909] p-4 border border-white/[0.07]">
          <p className="truncate font-mono text-[11px] text-[#9A9E9B]">{previewUrl}</p>
          <p className="mt-1 line-clamp-1 text-base font-medium text-[#8AB4F8]">
            {seo.metaTitle || draft.branding.siteName}
          </p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#BDC1C6]">
            {seo.metaDescription || 'Tambahkan meta deskripsi untuk tampil di hasil pencarian Google.'}
          </p>
        </div>
      </section>

      {/* Main SEO Grid */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Core Meta Tags */}
        <section className="space-y-4 border border-white/[0.09] bg-[#0F1110] p-5">
          <h2 className="border-b border-white/[0.08] pb-3 font-display text-sm text-[#F4F5F4]">
            Meta Dasar & Indexing
          </h2>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="seo-meta-title"
                className="font-mono text-[10px] tracking-widest text-[#8B908C] uppercase"
              >
                Meta Title (Judul Halaman)
              </label>
              <span className={`font-mono text-[10px] tabular-nums ${titleMeter.tone}`}>
                {titleMeter.label}
              </span>
            </div>
            <input
              id="seo-meta-title"
              type="text"
              value={seo.metaTitle}
              onChange={(e) => updateSeo('metaTitle', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="seo-meta-desc"
                className="font-mono text-[10px] tracking-widest text-[#8B908C] uppercase"
              >
                Meta Description
              </label>
              <span className={`font-mono text-[10px] tabular-nums ${descMeter.tone}`}>
                {descMeter.label}
              </span>
            </div>
            <textarea
              id="seo-meta-desc"
              rows={3}
              value={seo.metaDescription}
              onChange={(e) => updateSeo('metaDescription', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="seo-keywords" className={LABEL_CLASS}>
              Kata Kunci (Keywords, pisahkan dengan koma)
            </label>
            <input
              id="seo-keywords"
              type="text"
              value={seo.metaKeywords}
              onChange={(e) => updateSeo('metaKeywords', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="seo-canonical" className={LABEL_CLASS}>
                Canonical URL (Opsional)
              </label>
              <input
                id="seo-canonical"
                type="url"
                value={seo.canonicalUrl}
                onChange={(e) => updateSeo('canonicalUrl', e.target.value)}
                placeholder="https://sinnay.com"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="seo-robots" className={LABEL_CLASS}>
                Robots Indexing
              </label>
              <select
                id="seo-robots"
                value={seo.robots}
                onChange={(e) =>
                  updateSeo('robots', e.target.value as SiteSeo['robots'])
                }
                className={INPUT_CLASS}
              >
                <option value="index, follow">index, follow (Izinkan Google)</option>
                <option value="noindex, nofollow">noindex, nofollow (Sembunyikan)</option>
              </select>
            </div>
          </div>

          {/* Schema.org JSON-LD */}
          <div className="space-y-4 border-t border-white/[0.08] pt-4">
            <h3 className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
              Data Terstruktur Schema.org (JSON-LD)
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="seo-schema-type" className={LABEL_CLASS}>
                  Tipe Entitas Schema
                </label>
                <select
                  id="seo-schema-type"
                  value={seo.schemaOrgType}
                  onChange={(e) =>
                    updateSeo('schemaOrgType', e.target.value as SiteSeo['schemaOrgType'])
                  }
                  className={INPUT_CLASS}
                >
                  <option value="Organization">Organization</option>
                  <option value="LocalBusiness">LocalBusiness</option>
                  <option value="EventVenue">EventVenue</option>
                </select>
              </div>

              <div>
                <label htmlFor="seo-schema-phone" className={LABEL_CLASS}>
                  Telepon Resmi
                </label>
                <input
                  id="seo-schema-phone"
                  type="text"
                  value={seo.schemaOrgPhone}
                  onChange={(e) => updateSeo('schemaOrgPhone', e.target.value)}
                  placeholder="+62 21 7190 4800"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label htmlFor="seo-schema-address" className={LABEL_CLASS}>
                Alamat Kantor / Studio
              </label>
              <input
                id="seo-schema-address"
                type="text"
                value={seo.schemaOrgAddress}
                onChange={(e) => updateSeo('schemaOrgAddress', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </section>

        {/* OpenGraph & Twitter Social Cards */}
        <section className="space-y-4 border border-white/[0.09] bg-[#0F1110] p-5">
          <h2 className="border-b border-white/[0.08] pb-3 font-display text-sm text-[#F4F5F4]">
            Kartu Share Sosial (OpenGraph & Twitter)
          </h2>

          <div>
            <label htmlFor="seo-og-title" className={LABEL_CLASS}>
              OpenGraph Title (WhatsApp / LinkedIn / Facebook)
            </label>
            <input
              id="seo-og-title"
              type="text"
              value={seo.ogTitle}
              onChange={(e) => updateSeo('ogTitle', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="seo-og-desc" className={LABEL_CLASS}>
              OpenGraph Description
            </label>
            <textarea
              id="seo-og-desc"
              rows={3}
              value={seo.ogDescription}
              onChange={(e) => updateSeo('ogDescription', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="seo-og-image" className={LABEL_CLASS}>
              Gambar Preview Share (OG Image)
            </label>
            <input
              id="seo-og-image"
              type="text"
              value={seo.ogImage}
              onChange={(e) => updateSeo('ogImage', e.target.value)}
              className={INPUT_CLASS}
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {ADMIN_PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.path}
                  type="button"
                  onClick={() => updateSeo('ogImage', preset.path)}
                  className={`border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors ${
                    seo.ogImage === preset.path
                      ? 'border-[#B5F71E] bg-[#B5F71E]/15 text-[#B5F71E]'
                      : 'border-white/10 bg-[#080909] text-[#9A9E9B] hover:text-[#F4F5F4]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {seo.ogImage ? (
              <div className="mt-3 h-36 w-full overflow-hidden border border-white/[0.08]">
                <SafeMedia
                  src={seo.ogImage}
                  alt={seo.ogTitle || 'Preview OG'}
                  fallbackTitle="OpenGraph Preview"
                  className="h-full w-full"
                />
              </div>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="seo-og-sitename" className={LABEL_CLASS}>
                OG Site Name
              </label>
              <input
                id="seo-og-sitename"
                type="text"
                value={seo.ogSiteName}
                onChange={(e) => updateSeo('ogSiteName', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="seo-twitter-card" className={LABEL_CLASS}>
                Twitter Card
              </label>
              <select
                id="seo-twitter-card"
                value={seo.twitterCard}
                onChange={(e) =>
                  updateSeo('twitterCard', e.target.value as SiteSeo['twitterCard'])
                }
                className={INPUT_CLASS}
              >
                <option value="summary_large_image">Large Image</option>
                <option value="summary">Summary</option>
              </select>
            </div>

            <div>
              <label htmlFor="seo-twitter-handle" className={LABEL_CLASS}>
                Handle X / Twitter
              </label>
              <input
                id="seo-twitter-handle"
                type="text"
                value={seo.twitterHandle}
                onChange={(e) => updateSeo('twitterHandle', e.target.value)}
                placeholder="@sinnayevent"
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
