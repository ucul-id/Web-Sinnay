import { useEffect, useState } from 'react';
import { Check, MousePointer2, Save } from 'lucide-react';
import { MagneticCursor } from '../../motion/MagneticCursor';
import {
  CURSOR_EFFECT_META,
  LAYOUT_PRESET_META,
  type CursorEffectId,
  type LayoutPresetId,
  type SiteSettings,
} from '../../types/siteSettings';

interface AdminLayoutCursorPanelProps {
  settings: SiteSettings;
  isSaving: boolean;
  onSave: (next: SiteSettings) => Promise<void>;
}

function LayoutWireframe({ id, active }: { id: LayoutPresetId; active: boolean }) {
  const accent = active ? 'bg-[#B5F71E]' : 'bg-white/30';
  const soft = active ? 'bg-[#B5F71E]/25' : 'bg-white/10';
  const subtle = 'bg-white/[0.06]';

  if (id === 'maadu-kinetic') {
    return (
      <div className="flex h-24 w-full flex-col gap-1.5 border border-white/[0.08] bg-[#080909] p-2">
        <div className="grid grid-cols-12 gap-1.5">
          <div className={`col-span-5 h-5 ${accent}`} />
          <div className={`col-span-4 h-5 ${subtle}`} />
          <div className={`col-span-3 h-5 ${soft}`} />
        </div>
        <div className={`h-7 w-full ${soft}`} />
        <div className="grid flex-1 grid-cols-3 gap-1.5">
          <div className={subtle} />
          <div className={accent} />
          <div className={subtle} />
        </div>
      </div>
    );
  }

  if (id === 'editorial-magazine') {
    return (
      <div className="flex h-24 w-full flex-col gap-1.5 border border-white/[0.08] bg-[#080909] p-2">
        <div className={`h-4 w-3/4 ${accent}`} />
        <div className="grid flex-1 grid-cols-12 gap-1.5">
          <div className="col-span-5 flex flex-col gap-1">
            <div className={`h-2.5 w-full ${subtle}`} />
            <div className={`h-2.5 w-4/5 ${subtle}`} />
            <div className={`flex-1 ${soft}`} />
          </div>
          <div className={`col-span-7 ${soft}`} />
        </div>
      </div>
    );
  }

  if (id === 'monolith-grid') {
    return (
      <div className="flex h-24 w-full flex-col gap-1.5 border border-white/[0.08] bg-[#080909] p-2">
        <div className="grid grid-cols-4 gap-1">
          <div className={`h-3 ${accent}`} />
          <div className={`h-3 ${subtle}`} />
          <div className={`h-3 ${subtle}`} />
          <div className={`h-3 ${subtle}`} />
        </div>
        <div className="grid flex-1 grid-cols-3 gap-1.5">
          <div className={soft} />
          <div className={soft} />
          <div className={soft} />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className={`h-3 ${subtle}`} />
          <div className={`h-3 ${subtle}`} />
        </div>
      </div>
    );
  }

  if (id === 'cinematic-showcase') {
    return (
      <div className="flex h-24 w-full flex-col gap-1.5 border border-white/[0.08] bg-[#080909] p-2">
        <div className={`relative flex-1 ${soft}`}>
          <div className={`absolute bottom-1.5 left-1.5 h-2.5 w-1/2 ${accent}`} />
          <div className="absolute right-1.5 bottom-1.5 flex gap-1">
            <span className={`h-1.5 w-3 ${accent}`} />
            <span className="h-1.5 w-2 bg-white/25" />
            <span className="h-1.5 w-2 bg-white/25" />
          </div>
        </div>
        <div className="grid grid-cols-12 gap-1.5">
          <div className={`col-span-7 h-5 ${subtle}`} />
          <div className={`col-span-5 h-5 ${subtle}`} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-24 w-full flex-col gap-1.5 border border-white/[0.08] bg-[#080909] p-2">
      <div className="grid grid-cols-12 gap-1.5">
        <div className="col-span-6 flex flex-col gap-1">
          <div className={`h-3.5 w-5/6 ${accent}`} />
          <div className={`h-2 w-2/3 ${subtle}`} />
          <div className={`h-2.5 w-1/2 ${soft}`} />
        </div>
        <div className={`col-span-6 h-10 ${soft}`} />
      </div>
      <div className="grid flex-1 grid-cols-4 gap-1">
        <div className={subtle} />
        <div className={subtle} />
        <div className={subtle} />
        <div className={subtle} />
      </div>
    </div>
  );
}

export function AdminLayoutCursorPanel({
  settings,
  isSaving,
  onSave,
}: AdminLayoutCursorPanelProps) {
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [previewCursorActive, setPreviewCursorActive] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleLayoutSelect = (layoutPreset: LayoutPresetId) => {
    setDraft((prev) => ({ ...prev, layoutPreset }));
  };

  const handleCursorSelect = (cursorEffect: CursorEffectId) => {
    setDraft((prev) => ({ ...prev, cursorEffect }));
  };

  const hasChanges =
    draft.layoutPreset !== settings.layoutPreset || draft.cursorEffect !== settings.cursorEffect;

  return (
    <div className="space-y-8">
      {/* Live cursor preview when admin tests inside the sandbox */}
      {previewCursorActive ? <MagneticCursor effect={draft.cursorEffect} /> : null}

      {/* Top Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/[0.09] bg-[#0F1110] px-5 py-4">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
            Arsitektur & Interaksi
          </p>
          <p className="mt-1 text-xs text-[#9A9E9B]">
            Pilih salah satu dari 5 konsep layout konten dan mode efek kursor tanpa delay untuk
            halaman publik.
          </p>
        </div>

        <button
          type="button"
          disabled={isSaving}
          onClick={() => onSave(draft)}
          className="inline-flex min-h-[40px] items-center gap-2 bg-[#B5F71E] px-5 text-xs font-semibold tracking-wide text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d] disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{isSaving ? 'Menyimpan...' : hasChanges ? 'Terapkan Perubahan' : 'Tersimpan'}</span>
        </button>
      </div>

      {/* Section 1: 5 Layout Presets */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-sm text-[#F4F5F4]">
              5 Pilihan Konsep Layout Website
            </h2>
            <p className="mt-1 text-xs text-[#8B908C]">
              Setiap layout mengubah struktur visual, komposisi hero, dan cara penyajian portofolio
              dengan data konten yang sama.
            </p>
          </div>
          <span className="font-mono text-[10px] text-[#B5F71E] uppercase">
            Aktif:{' '}
            {LAYOUT_PRESET_META.find((item) => item.id === draft.layoutPreset)?.name ??
              draft.layoutPreset}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {LAYOUT_PRESET_META.map((preset) => {
            const active = draft.layoutPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLayoutSelect(preset.id)}
                className={`group flex flex-col justify-between border p-5 text-left transition-colors ${
                  active
                    ? 'border-[#B5F71E] bg-[#B5F71E]/[0.06]'
                    : 'border-white/[0.09] bg-[#0F1110] hover:border-white/25'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] tracking-widest text-[#8B908C] uppercase">
                      Konsep {preset.code}
                    </span>
                    {active ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#B5F71E] uppercase">
                        <Check className="h-3 w-3" />
                        Dipilih
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3">
                    <LayoutWireframe id={preset.id} active={active} />
                  </div>

                  <h3 className="mt-4 font-display text-sm text-[#F4F5F4]">{preset.name}</h3>
                  <p className="mt-1 font-mono text-[10px] text-[#B5F71E]/85">{preset.tagline}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#9A9E9B]">
                    {preset.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: 5 Zero-Delay Cursor Effects */}
      <section className="space-y-4 border-t border-white/[0.08] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-sm text-[#F4F5F4]">
              Opsi Animasi Kursor (Ringan & Tanpa Delay)
            </h2>
            <p className="mt-1 text-xs text-[#8B908C]">
              Kursor asli sistem tetap aktif dengan akselerasi GPU 0ms. Tidak ada lagi rasa berat
              atau tertinggal saat menggerakkan mouse.
            </p>
          </div>
          <span className="font-mono text-[10px] text-[#B5F71E] uppercase">
            Efek:{' '}
            {CURSOR_EFFECT_META.find((item) => item.id === draft.cursorEffect)?.name ??
              draft.cursorEffect}
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {CURSOR_EFFECT_META.map((cursor) => {
            const active = draft.cursorEffect === cursor.id;
            return (
              <button
                key={cursor.id}
                type="button"
                onClick={() => handleCursorSelect(cursor.id)}
                className={`border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#B5F71E] bg-[#B5F71E]/[0.07]'
                    : 'border-white/[0.09] bg-[#0F1110] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs text-[#F4F5F4]">{cursor.name}</span>
                  {active ? <Check className="h-3.5 w-3.5 shrink-0 text-[#B5F71E]" /> : null}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#8B908C]">{cursor.description}</p>
              </button>
            );
          })}
        </div>

        {/* Live Interactive Cursor Test Pad */}
        <div
          onMouseEnter={() => setPreviewCursorActive(true)}
          onMouseLeave={() => setPreviewCursorActive(false)}
          className="relative overflow-hidden border border-dashed border-[#B5F71E]/35 bg-[#0B0D0C] p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <MousePointer2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B5F71E]" />
              <div>
                <p className="font-mono text-[11px] tracking-wider text-[#F4F5F4] uppercase">
                  Area Uji Kursor Langsung
                </p>
                <p className="mt-1 text-xs text-[#8B908C]">
                  Gerakkan pointer Anda di dalam kotak ini untuk merasakan respons kursor pilihan
                  Anda sebelum disimpan.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSave(draft)}
                className="border border-white/15 bg-[#121514] px-3.5 py-2 font-mono text-[10px] text-[#E6E8E6] uppercase transition-colors hover:border-[#B5F71E] hover:text-[#B5F71E]"
              >
                Hover Tombol
              </button>
              <a
                href="#test-cursor"
                onClick={(e) => e.preventDefault()}
                data-cursor-label="LIHAT"
                className="border border-[#B5F71E]/40 bg-[#B5F71E]/10 px-3.5 py-2 font-mono text-[10px] text-[#B5F71E] uppercase"
              >
                Hover Kartu Proyek
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
