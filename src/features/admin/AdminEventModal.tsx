import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  ADMIN_EVENT_CATEGORY_OPTIONS,
  ADMIN_PRESET_IMAGES,
  type AdminEventCategory,
  type AdminEventInput,
  type AdminEventRecord,
} from '../../types/admin';
import type { EventMetric } from '../../types/event';
import { SafeMedia } from '../../ui/SafeMedia';

interface AdminEventModalProps {
  isOpen: boolean;
  editingEvent: AdminEventRecord | null;
  isSaving: boolean;
  fieldErrors: Record<string, string>;
  formError: string | null;
  onClose: () => void;
  onSave: (payload: AdminEventInput, editingId?: string) => Promise<void>;
}

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90);
}

function buildInitialState(editingEvent: AdminEventRecord | null): AdminEventInput {
  if (editingEvent) {
    return {
      slug: editingEvent.slug,
      title: editingEvent.title,
      client: editingEvent.client,
      category: editingEvent.category,
      year: editingEvent.year,
      location: editingEvent.location,
      venue: editingEvent.venue,
      attendees: editingEvent.attendees,
      imageUrl: editingEvent.imageUrl,
      imageAlt: editingEvent.imageAlt,
      summary: editingEvent.summary,
      challenge: editingEvent.challenge,
      solution: editingEvent.solution,
      deliverables: editingEvent.deliverables.length > 0 ? [...editingEvent.deliverables] : [''],
      metrics:
        editingEvent.metrics.length > 0
          ? editingEvent.metrics.map((m) => ({ ...m }))
          : [{ label: '', value: '' }],
      featured: editingEvent.featured,
      isPublished: editingEvent.isPublished,
      sortOrder: editingEvent.sortOrder,
    };
  }

  return {
    slug: '',
    title: '',
    client: '',
    category: 'concert-festival',
    year: String(new Date().getFullYear()),
    location: 'Jakarta',
    venue: '',
    attendees: '',
    imageUrl: ADMIN_PRESET_IMAGES[0].path,
    imageAlt: '',
    summary: '',
    challenge: '',
    solution: '',
    deliverables: ['Arsitektur Panggung & Rigging', 'Show Calling & Stage Management'],
    metrics: [{ label: 'Total Penonton', value: '' }],
    featured: false,
    isPublished: true,
    sortOrder: 10,
  };
}

export function AdminEventModal({
  isOpen,
  editingEvent,
  isSaving,
  fieldErrors,
  formError,
  onClose,
  onSave,
}: AdminEventModalProps) {
  const [form, setForm] = useState<AdminEventInput>(() => buildInitialState(editingEvent));
  const [slugTouched, setSlugTouched] = useState(Boolean(editingEvent));

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState(editingEvent));
      setSlugTouched(Boolean(editingEvent));
    }
  }, [isOpen, editingEvent]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const updateField = <K extends keyof AdminEventInput>(key: K, value: AdminEventInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleTitleChange = (nextTitle: string) => {
    setForm((prev) => ({
      ...prev,
      title: nextTitle,
      slug: slugTouched ? prev.slug : slugifyTitle(nextTitle),
    }));
  };

  const updateDeliverable = (index: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.deliverables];
      next[index] = value;
      return { ...prev, deliverables: next };
    });
  };

  const addDeliverable = () => {
    setForm((prev) => ({ ...prev, deliverables: [...prev.deliverables, ''] }));
  };

  const removeDeliverable = (index: number) => {
    setForm((prev) => ({
      ...prev,
      deliverables: prev.deliverables.filter((_, i) => i !== index),
    }));
  };

  const updateMetric = (index: number, key: keyof EventMetric, value: string) => {
    setForm((prev) => {
      const next = prev.metrics.map((item, i) => (i === index ? { ...item, [key]: value } : item));
      return { ...prev, metrics: next };
    });
  };

  const addMetric = () => {
    setForm((prev) => ({
      ...prev,
      metrics: [...prev.metrics, { label: '', value: '' }],
    }));
  };

  const removeMetric = (index: number) => {
    setForm((prev) => ({
      ...prev,
      metrics: prev.metrics.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const cleanedPayload: AdminEventInput = {
      ...form,
      slug: form.slug.trim() || slugifyTitle(form.title),
      imageAlt: form.imageAlt.trim() || form.title.trim(),
      deliverables: form.deliverables.map((item) => item.trim()).filter(Boolean),
      metrics: form.metrics
        .map((m) => ({ label: m.label.trim(), value: m.value.trim() }))
        .filter((m) => m.label && m.value),
    };
    await onSave(cleanedPayload, editingEvent?.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div className="flex h-full w-full max-w-[720px] flex-col border-l border-white/[0.1] bg-[#0B0D0C] text-[#F4F5F4]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div>
            <p className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
              {editingEvent ? `Edit · ${editingEvent.id}` : 'Proyek Baru'}
            </p>
            <h2 id="event-modal-title" className="font-display text-base text-[#F4F5F4]">
              {editingEvent ? 'Perbarui Proyek Event' : 'Tambah Proyek Event'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Tutup form proyek"
            className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#9A9E9B] transition-colors hover:border-[#B5F71E] hover:text-[#F4F5F4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6" noValidate>
          <div className="space-y-6">
            {formError ? (
              <div
                role="alert"
                className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
              >
                {formError}
              </div>
            ) : null}

            {/* Basic Identity */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Judul Proyek *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Contoh: Jakarta Kinetic Soundwave"
                  className="w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3.5 text-sm text-[#F4F5F4] placeholder:text-[#5F6461] focus:border-[#B5F71E] focus:outline-none"
                />
                {fieldErrors.title ? (
                  <p className="text-[11px] text-red-400">{fieldErrors.title}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Slug URL *
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    updateField('slug', e.target.value);
                  }}
                  placeholder="jakarta-kinetic-soundwave"
                  className="w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3.5 font-mono text-xs text-[#F4F5F4] placeholder:text-[#5F6461] focus:border-[#B5F71E] focus:outline-none"
                />
                {fieldErrors.slug ? (
                  <p className="text-[11px] text-red-400">{fieldErrors.slug}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Nama Klien *
                </label>
                <input
                  type="text"
                  value={form.client}
                  onChange={(e) => updateField('client', e.target.value)}
                  placeholder="Contoh: PT Suara Nusantara"
                  className="w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3.5 text-sm text-[#F4F5F4] placeholder:text-[#5F6461] focus:border-[#B5F71E] focus:outline-none"
                />
                {fieldErrors.client ? (
                  <p className="text-[11px] text-red-400">{fieldErrors.client}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Kategori *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value as AdminEventCategory)}
                  className="w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                >
                  {ADMIN_EVENT_CATEGORY_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.category ? (
                  <p className="text-[11px] text-red-400">{fieldErrors.category}</p>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                    Tahun *
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={form.year}
                    onChange={(e) => updateField('year', e.target.value)}
                    placeholder="2025"
                    className="w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                  />
                  {fieldErrors.year ? (
                    <p className="text-[11px] text-red-400">{fieldErrors.year}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={form.sortOrder}
                    onChange={(e) => updateField('sortOrder', Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Kota / Lokasi *
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="Jakarta"
                  className="w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3.5 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
                {fieldErrors.location ? (
                  <p className="text-[11px] text-red-400">{fieldErrors.location}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Skala Audiens *
                </label>
                <input
                  type="text"
                  value={form.attendees}
                  onChange={(e) => updateField('attendees', e.target.value)}
                  placeholder="10.000 penonton"
                  className="w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3.5 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
                {fieldErrors.attendees ? (
                  <p className="text-[11px] text-red-400">{fieldErrors.attendees}</p>
                ) : null}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Venue *
                </label>
                <input
                  type="text"
                  value={form.venue}
                  onChange={(e) => updateField('venue', e.target.value)}
                  placeholder="Indonesia Arena, Senayan"
                  className="w-full min-h-[42px] border border-white/[0.12] bg-[#080909] px-3.5 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
                {fieldErrors.venue ? (
                  <p className="text-[11px] text-red-400">{fieldErrors.venue}</p>
                ) : null}
              </div>
            </div>

            {/* Media Picker & Preview */}
            <div className="space-y-3 border-t border-white/[0.08] pt-5">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Foto Utama Proyek *
                </label>
                <span className="font-mono text-[10px] text-[#6E7370]">
                  Pilih galeri atau URL HTTPS
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {ADMIN_PRESET_IMAGES.map((preset) => {
                  const selected = form.imageUrl === preset.path;
                  return (
                    <button
                      key={preset.path}
                      type="button"
                      onClick={() => updateField('imageUrl', preset.path)}
                      title={preset.label}
                      className={`group relative aspect-[4/3] overflow-hidden border transition-colors ${
                        selected ? 'border-[#B5F71E]' : 'border-white/[0.12] hover:border-white/40'
                      }`}
                    >
                      <SafeMedia
                        src={preset.path}
                        alt={preset.label}
                        fallbackTitle={preset.label}
                        className="h-full w-full"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => updateField('imageUrl', e.target.value)}
                    placeholder="https://... atau /src/assets/images/..."
                    className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                  />
                  {fieldErrors.imageUrl ? (
                    <p className="text-[11px] text-red-400">{fieldErrors.imageUrl}</p>
                  ) : null}
                </div>
                <div className="aspect-[16/10] overflow-hidden border border-white/[0.1]">
                  <SafeMedia
                    src={form.imageUrl}
                    alt={form.imageAlt || form.title || 'Pratinjau proyek'}
                    fallbackTitle="Pratinjau"
                    className="h-full w-full"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Teks Alternatif Gambar (SEO / Aksesibilitas)
                </label>
                <input
                  type="text"
                  value={form.imageAlt}
                  onChange={(e) => updateField('imageAlt', e.target.value)}
                  placeholder="Deskripsi singkat suasana panggung atau instalasi"
                  className="w-full min-h-[40px] border border-white/[0.12] bg-[#080909] px-3.5 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
              </div>
            </div>

            {/* Editorial Copy */}
            <div className="space-y-4 border-t border-white/[0.08] pt-5">
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Ringkasan Proyek *
                </label>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => updateField('summary', e.target.value)}
                  placeholder="Gambaran singkat konsep panggung dan skala produksi."
                  className="w-full border border-white/[0.12] bg-[#080909] p-3 text-sm text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                />
                {fieldErrors.summary ? (
                  <p className="text-[11px] text-red-400">{fieldErrors.summary}</p>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                    Tantangan Utama *
                  </label>
                  <textarea
                    rows={3}
                    value={form.challenge}
                    onChange={(e) => updateField('challenge', e.target.value)}
                    placeholder="Kondisi teknis atau kreatif yang perlu dipecahkan."
                    className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs leading-relaxed text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                  />
                  {fieldErrors.challenge ? (
                    <p className="text-[11px] text-red-400">{fieldErrors.challenge}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                    Solusi Produksi *
                  </label>
                  <textarea
                    rows={3}
                    value={form.solution}
                    onChange={(e) => updateField('solution', e.target.value)}
                    placeholder="Pendekatan arsitektur panggung, tata cahaya, dan manajemen produksi."
                    className="w-full border border-white/[0.12] bg-[#080909] p-3 text-xs leading-relaxed text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                  />
                  {fieldErrors.solution ? (
                    <p className="text-[11px] text-red-400">{fieldErrors.solution}</p>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Deliverables */}
            <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Lingkup Produksi (Deliverables)
                </label>
                <button
                  type="button"
                  onClick={addDeliverable}
                  className="inline-flex items-center gap-1 font-mono text-[10px] text-[#B5F71E] uppercase hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  Tambah Item
                </button>
              </div>
              <div className="space-y-2">
                {form.deliverables.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateDeliverable(idx, e.target.value)}
                      placeholder="Contoh: Timecode Lighting Design"
                      className="flex-1 min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeDeliverable(idx)}
                      aria-label="Hapus deliverable"
                      className="inline-flex h-[38px] w-[38px] items-center justify-center border border-white/[0.1] text-[#8B908C] hover:border-red-500/40 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Metrics */}
            <div className="space-y-2.5 border-t border-white/[0.08] pt-5">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] tracking-wider text-[#9A9E9B] uppercase">
                  Metrik Capaian
                </label>
                <button
                  type="button"
                  onClick={addMetric}
                  className="inline-flex items-center gap-1 font-mono text-[10px] text-[#B5F71E] uppercase hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  Tambah Metrik
                </button>
              </div>
              <div className="space-y-2">
                {form.metrics.map((metric, idx) => (
                  <div key={idx} className="grid grid-cols-[1fr_140px_38px] gap-2">
                    <input
                      type="text"
                      value={metric.label}
                      onChange={(e) => updateMetric(idx, 'label', e.target.value)}
                      placeholder="Label (mis. Kapasitas Terjual)"
                      className="min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={metric.value}
                      onChange={(e) => updateMetric(idx, 'value', e.target.value)}
                      placeholder="Nilai (16.500)"
                      className="min-h-[38px] border border-white/[0.12] bg-[#080909] px-3 font-mono text-xs text-[#F4F5F4] focus:border-[#B5F71E] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeMetric(idx)}
                      aria-label="Hapus metrik"
                      className="inline-flex h-[38px] w-[38px] items-center justify-center border border-white/[0.1] text-[#8B908C] hover:border-red-500/40 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Visibility toggles */}
            <div className="grid gap-4 border-t border-white/[0.08] pt-5 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-between border border-white/[0.1] bg-[#111312] px-4 py-3">
                <div>
                  <span className="block text-xs font-medium text-[#F4F5F4]">Tayang di Website</span>
                  <span className="block text-[11px] text-[#8B908C]">
                    Tampilkan pada halaman portofolio publik
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => updateField('isPublished', e.target.checked)}
                  className="h-4 w-4 accent-[#B5F71E]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between border border-white/[0.1] bg-[#111312] px-4 py-3">
                <div>
                  <span className="block text-xs font-medium text-[#F4F5F4]">Sorotan Utama</span>
                  <span className="block text-[11px] text-[#8B908C]">
                    Tampilkan pada kartu unggulan hero
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => updateField('featured', e.target.checked)}
                  className="h-4 w-4 accent-[#B5F71E]"
                />
              </label>
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="mt-8 flex items-center justify-end gap-3 border-t border-white/[0.08] pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="min-h-[42px] border border-white/15 px-5 text-xs font-medium tracking-wider text-[#9A9E9B] uppercase transition-colors hover:border-white/40 hover:text-[#F4F5F4]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[42px] bg-[#B5F71E] px-6 text-xs font-semibold tracking-wider text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d] disabled:opacity-60"
            >
              {isSaving
                ? 'Menyimpan...'
                : editingEvent
                  ? 'Simpan Perubahan'
                  : 'Publikasikan Proyek'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
