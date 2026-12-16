import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import type { SiteSettings, TestimonialContent } from '../../types/siteSettings';

type ContentSubTab = 'hero' | 'about' | 'disciplines' | 'testimonials' | 'contact';

interface AdminContentEditorProps {
  settings: SiteSettings;
  isSaving: boolean;
  onSave: (next: SiteSettings) => Promise<void>;
}

const SUB_TABS: Array<{ id: ContentSubTab; label: string }> = [
  { id: 'hero', label: 'Hero & Partner' },
  { id: 'about', label: 'Tentang & Manifesto' },
  { id: 'disciplines', label: '4 Layanan Utama' },
  { id: 'testimonials', label: 'Testimoni & Inti' },
  { id: 'contact', label: 'Kontak & Marquee' },
];

export function AdminContentEditor({ settings, isSaving, onSave }: AdminContentEditorProps) {
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [subTab, setSubTab] = useState<ContentSubTab>('hero');

  const updateHero = <K extends keyof SiteSettings['content']['hero']>(
    key: K,
    value: SiteSettings['content']['hero'][K],
  ) => {
    setDraft((prev) => ({
      ...prev,
      content: { ...prev.content, hero: { ...prev.content.hero, [key]: value } },
    }));
  };

  const updateAbout = <K extends keyof SiteSettings['content']['about']>(
    key: K,
    value: SiteSettings['content']['about'][K],
  ) => {
    setDraft((prev) => ({
      ...prev,
      content: { ...prev.content, about: { ...prev.content.about, [key]: value } },
    }));
  };

  const updateDiscipline = (
    idx: number,
    field: 'title' | 'subtitle' | 'tagline' | 'description',
    value: string,
  ) => {
    setDraft((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        disciplines: prev.content.disciplines.map((item, i) =>
          i === idx ? { ...item, [field]: value } : item,
        ),
      },
    }));
  };

  const updateTestimonial = (idx: number, field: keyof TestimonialContent, value: string) => {
    setDraft((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        testimonials: prev.content.testimonials.map((item, i) =>
          i === idx ? { ...item, [field]: value } : item,
        ),
      },
    }));
  };

  const addTestimonial = () => {
    setDraft((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        testimonials: [
          ...prev.content.testimonials,
          {
            highlightQuote: 'Kolaborasi produksi yang sangat presisi dan',
            continuationQuote: 'memberikan dampak visual luar biasa bagi brand kami.',
            name: 'Nama Klien',
            role: 'Jabatan, Perusahaan',
            initials: 'NK',
          },
        ],
      },
    }));
  };

  const removeTestimonial = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        testimonials: prev.content.testimonials.filter((_, i) => i !== idx),
      },
    }));
  };

  const updateCoreImpact = <K extends keyof SiteSettings['content']['coreImpact']>(
    key: K,
    value: SiteSettings['content']['coreImpact'][K],
  ) => {
    setDraft((prev) => ({
      ...prev,
      content: { ...prev.content, coreImpact: { ...prev.content.coreImpact, [key]: value } },
    }));
  };

  const updateContact = <K extends keyof SiteSettings['content']['contact']>(
    key: K,
    value: SiteSettings['content']['contact'][K],
  ) => {
    setDraft((prev) => ({
      ...prev,
      content: { ...prev.content, contact: { ...prev.content.contact, [key]: value } },
    }));
  };

  const handleSave = () => onSave(draft);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex flex-wrap gap-1.5">
          {SUB_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[36px] border px-3.5 font-mono text-[10px] uppercase transition-colors ${
                subTab === tab.id
                  ? 'border-[#B5F71E] bg-[#B5F71E]/15 text-[#B5F71E]'
                  : 'border-white/[0.1] bg-[#0F1110] text-[#9A9E9B] hover:text-[#F4F5F4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex min-h-[40px] items-center gap-2 bg-[#B5F71E] px-5 text-xs font-semibold tracking-wider text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d] disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{isSaving ? 'Menyimpan...' : 'Simpan Konten'}</span>
        </button>
      </div>

      {/* HERO TAB */}
      {subTab === 'hero' ? (
        <div className="grid gap-5 border border-white/[0.09] bg-[#0F1110] p-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Judul Baris 1
            </label>
            <input
              type="text"
              value={draft.content.hero.line1}
              onChange={(e) => updateHero('line1', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Label Tahun / Superscript
            </label>
            <input
              type="text"
              value={draft.content.hero.superscript}
              onChange={(e) => updateHero('superscript', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Judul Baris 2
            </label>
            <input
              type="text"
              value={draft.content.hero.line2}
              onChange={(e) => updateHero('line2', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Judul Baris 3
            </label>
            <input
              type="text"
              value={draft.content.hero.line3}
              onChange={(e) => updateHero('line3', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Tagline Hero
            </label>
            <textarea
              rows={2}
              value={draft.content.hero.tagline}
              onChange={(e) => updateHero('tagline', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Skor Rating & Label
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={draft.content.hero.ratingScore}
                onChange={(e) => updateHero('ratingScore', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
              <input
                type="text"
                value={draft.content.hero.ratingLabel}
                onChange={(e) => updateHero('ratingLabel', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Statistik Produksi (Angka & Label)
            </label>
            <div className="grid grid-cols-[100px_1fr] gap-2">
              <input
                type="text"
                value={draft.content.hero.statNumber}
                onChange={(e) => updateHero('statNumber', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
              <input
                type="text"
                value={draft.content.hero.statLabel}
                onChange={(e) => updateHero('statLabel', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Total Audiens & Label
            </label>
            <div className="grid grid-cols-[110px_1fr] gap-2">
              <input
                type="text"
                value={draft.content.hero.audienceCount}
                onChange={(e) => updateHero('audienceCount', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
              <input
                type="text"
                value={draft.content.hero.audienceLabel}
                onChange={(e) => updateHero('audienceLabel', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Label Studio & Karya Terbaik
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={draft.content.hero.studioLabel}
                onChange={(e) => updateHero('studioLabel', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
              <input
                type="text"
                value={draft.content.hero.bestWorkLabel}
                onChange={(e) => updateHero('bestWorkLabel', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Deskripsi Studio (Kolom Kanan Hero)
            </label>
            <textarea
              rows={2}
              value={draft.content.hero.studioDescription}
              onChange={(e) => updateHero('studioDescription', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Pernyataan Showreel Karya Terbaik
            </label>
            <input
              type="text"
              value={draft.content.hero.bestWorkStatement}
              onChange={(e) => updateHero('bestWorkStatement', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Daftar Partner / Klien (pisahkan dengan koma)
            </label>
            <input
              type="text"
              value={draft.content.hero.partners.join(', ')}
              onChange={(e) =>
                updateHero(
                  'partners',
                  e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                )
              }
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>
        </div>
      ) : null}

      {/* ABOUT / MANIFESTO TAB */}
      {subTab === 'about' ? (
        <div className="grid gap-5 border border-white/[0.09] bg-[#0F1110] p-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Manifesto (Teks Terang)
            </label>
            <textarea
              rows={2}
              value={draft.content.about.manifestoHighlight}
              onChange={(e) => updateAbout('manifestoHighlight', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Manifesto (Teks Lanjutan Redup)
            </label>
            <textarea
              rows={2}
              value={draft.content.about.manifestoMuted}
              onChange={(e) => updateAbout('manifestoMuted', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Paragraf Penjelasan Tentang Kami
            </label>
            <textarea
              rows={3}
              value={draft.content.about.manifestoBody}
              onChange={(e) => updateAbout('manifestoBody', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs leading-relaxed text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Bento Kiri (Angka Pengunjung)
            </label>
            <input
              type="text"
              value={draft.content.about.bentoLeftStat}
              onChange={(e) => updateAbout('bentoLeftStat', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Bento Tengah (Angka & Label)
            </label>
            <div className="grid grid-cols-[100px_1fr] gap-2">
              <input
                type="text"
                value={draft.content.about.bentoCenterNumber}
                onChange={(e) => updateAbout('bentoCenterNumber', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
              <input
                type="text"
                value={draft.content.about.bentoCenterLabel}
                onChange={(e) => updateAbout('bentoCenterLabel', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Caption Bento Tengah
            </label>
            <input
              type="text"
              value={draft.content.about.bentoCenterCaption}
              onChange={(e) => updateAbout('bentoCenterCaption', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Caption Bento Kanan (Rating)
            </label>
            <input
              type="text"
              value={draft.content.about.bentoRightCaption}
              onChange={(e) => updateAbout('bentoRightCaption', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Judul Jembatan Baris 1 & 2
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={draft.content.about.bridgeTitleLine1}
                onChange={(e) => updateAbout('bridgeTitleLine1', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
              <input
                type="text"
                value={draft.content.about.bridgeTitleLine2}
                onChange={(e) => updateAbout('bridgeTitleLine2', e.target.value)}
                className="min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Teks Tombol CTA
            </label>
            <input
              type="text"
              value={draft.content.about.bridgeCta}
              onChange={(e) => updateAbout('bridgeCta', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Subjudul Jembatan CTA
            </label>
            <textarea
              rows={2}
              value={draft.content.about.bridgeSubtitle}
              onChange={(e) => updateAbout('bridgeSubtitle', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>
        </div>
      ) : null}

      {/* 4 DISCIPLINES TAB */}
      {subTab === 'disciplines' ? (
        <div className="space-y-4">
          {draft.content.disciplines.map((item, idx) => (
            <div
              key={item.categoryId}
              className="grid gap-4 border border-white/[0.09] bg-[#0F1110] p-5 sm:grid-cols-2"
            >
              <div className="sm:col-span-2">
                <p className="font-mono text-[10px] text-[#B5F71E] uppercase">
                  Layanan 0{idx + 1} · {item.categoryId}
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                  Judul Layanan
                </label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateDiscipline(idx, 'title', e.target.value)}
                  className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                  Tagline Teknis
                </label>
                <input
                  type="text"
                  value={item.tagline}
                  onChange={(e) => updateDiscipline(idx, 'tagline', e.target.value)}
                  className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                  Ringkasan Baris Tertutup
                </label>
                <input
                  type="text"
                  value={item.subtitle}
                  onChange={(e) => updateDiscipline(idx, 'subtitle', e.target.value)}
                  className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                  Deskripsi Detail Layanan
                </label>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => updateDiscipline(idx, 'description', e.target.value)}
                  className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* TESTIMONIALS & CORE IMPACT TAB */}
      {subTab === 'testimonials' ? (
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm text-[#F4F5F4]">Daftar Testimoni Klien</h3>
              <button
                type="button"
                onClick={addTestimonial}
                className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#B5F71E]/50 px-3 font-mono text-[10px] text-[#B5F71E] uppercase hover:bg-[#B5F71E]/10"
              >
                <Plus className="h-3 w-3" />
                Tambah Testimoni
              </button>
            </div>

            {draft.content.testimonials.map((t, idx) => (
              <div
                key={idx}
                className="grid gap-4 border border-white/[0.09] bg-[#0F1110] p-5 sm:grid-cols-2"
              >
                <div className="flex items-center justify-between sm:col-span-2">
                  <span className="font-mono text-[10px] text-[#B5F71E] uppercase">
                    Testimoni 0{idx + 1}
                  </span>
                  {draft.content.testimonials.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeTestimonial(idx)}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8B908C] uppercase hover:text-red-300"
                    >
                      <Trash2 className="h-3 w-3" />
                      Hapus
                    </button>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                    Kutipan Pembuka (Teks Terang)
                  </label>
                  <textarea
                    rows={2}
                    value={t.highlightQuote}
                    onChange={(e) => updateTestimonial(idx, 'highlightQuote', e.target.value)}
                    className="w-full border border-white/[0.12] bg-[#080909] p-2.5 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                    Kutipan Lanjutan
                  </label>
                  <textarea
                    rows={2}
                    value={t.continuationQuote}
                    onChange={(e) => updateTestimonial(idx, 'continuationQuote', e.target.value)}
                    className="w-full border border-white/[0.12] bg-[#080909] p-2.5 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                    Nama Klien
                  </label>
                  <input
                    type="text"
                    value={t.name}
                    onChange={(e) => updateTestimonial(idx, 'name', e.target.value)}
                    className="w-full min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-[1fr_80px] gap-2">
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                      Jabatan & Perusahaan
                    </label>
                    <input
                      type="text"
                      value={t.role}
                      onChange={(e) => updateTestimonial(idx, 'role', e.target.value)}
                      className="w-full min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                      Inisial
                    </label>
                    <input
                      type="text"
                      maxLength={3}
                      value={t.initials}
                      onChange={(e) => updateTestimonial(idx, 'initials', e.target.value)}
                      className="w-full min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] uppercase focus:border-[#B5F71E] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Core Impact Block */}
          <div className="grid gap-4 border border-white/[0.09] bg-[#0F1110] p-5 sm:grid-cols-2">
            <h3 className="font-display text-sm text-[#F4F5F4] sm:col-span-2">
              Blok &ldquo;Inti Kami&rdquo; (Skala Dampak)
            </h3>
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                Pernyataan Utama
              </label>
              <textarea
                rows={2}
                value={draft.content.coreImpact.highlight}
                onChange={(e) => updateCoreImpact('highlight', e.target.value)}
                className="w-full border border-white/[0.12] bg-[#080909] p-2.5 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                Pernyataan Lanjutan
              </label>
              <textarea
                rows={2}
                value={draft.content.coreImpact.muted}
                onChange={(e) => updateCoreImpact('muted', e.target.value)}
                className="w-full border border-white/[0.12] bg-[#080909] p-2.5 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                Deskripsi Dampak
              </label>
              <input
                type="text"
                value={draft.content.coreImpact.body}
                onChange={(e) => updateCoreImpact('body', e.target.value)}
                className="w-full min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
                Label Metrik & Nilai Persen
              </label>
              <div className="grid grid-cols-[1fr_90px] gap-2">
                <input
                  type="text"
                  value={draft.content.coreImpact.metricLabel}
                  onChange={(e) => updateCoreImpact('metricLabel', e.target.value)}
                  className="min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
                <input
                  type="text"
                  value={draft.content.coreImpact.metricValue}
                  onChange={(e) => updateCoreImpact('metricValue', e.target.value)}
                  className="min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">Tahun</label>
              <input
                type="text"
                value={draft.content.coreImpact.year}
                onChange={(e) => updateCoreImpact('year', e.target.value)}
                className="w-full min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* CONTACT & MARQUEE TAB */}
      {subTab === 'contact' ? (
        <div className="grid gap-5 border border-white/[0.09] bg-[#0F1110] p-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Label Atas Kontak
            </label>
            <input
              type="text"
              value={draft.content.contact.eyebrow}
              onChange={(e) => updateContact('eyebrow', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Judul Seksi Kontak
            </label>
            <input
              type="text"
              value={draft.content.contact.heading}
              onChange={(e) => updateContact('heading', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Deskripsi Seksi Kontak
            </label>
            <textarea
              rows={2}
              value={draft.content.contact.description}
              onChange={(e) => updateContact('description', e.target.value)}
              className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Email Produksi
            </label>
            <input
              type="email"
              value={draft.content.contact.email}
              onChange={(e) => updateContact('email', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Alamat Studio & Workshop
            </label>
            <input
              type="text"
              value={draft.content.contact.address}
              onChange={(e) => updateContact('address', e.target.value)}
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Teks Pita Marquee Atas (pisahkan koma)
            </label>
            <input
              type="text"
              value={draft.content.marquee.topItems.join(', ')}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  content: {
                    ...prev.content,
                    marquee: {
                      ...prev.content.marquee,
                      topItems: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  },
                }))
              }
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block font-mono text-[10px] text-[#9A9E9B] uppercase">
              Teks Pita Marquee Bawah (pisahkan koma)
            </label>
            <input
              type="text"
              value={draft.content.marquee.bottomItems.join(', ')}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  content: {
                    ...prev.content,
                    marquee: {
                      ...prev.content.marquee,
                      bottomItems: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  },
                }))
              }
              className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
