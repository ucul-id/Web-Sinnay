import { Plus, Sparkles, Star } from 'lucide-react';
import { ScrollReveal } from '../motion/ScrollReveal';
import { DEFAULT_SITE_SETTINGS, type SitePageContent } from '../types/siteSettings';
import { SafeMedia } from '../ui/SafeMedia';

interface CapabilitiesSectionProps {
  content?: SitePageContent['about'];
  onStartProject: () => void;
}

export function CapabilitiesSection({
  content = DEFAULT_SITE_SETTINGS.content.about,
  onStartProject,
}: CapabilitiesSectionProps) {
  return (
    <section id="tentang" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        {/* BLOCK 3: Two-Tone Manifesto + Vertical Diamond Divider */}
        <ScrollReveal>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="relative flex flex-col justify-between gap-8 lg:col-span-3">
              <div>
                <div className="flex items-center gap-2">
                  {['IG', 'YT', 'LI'].map((channel) => (
                    <a
                      key={channel}
                      href="#kontak"
                      className="inline-flex h-7 w-7 items-center justify-center border border-white/15 bg-[#111312] font-mono text-[10px] text-[#F4F5F4] transition-colors hover:border-[#B5F71E] hover:text-[#B5F71E]"
                    >
                      {channel}
                    </a>
                  ))}
                  <span className="ml-2 text-xs text-[#7A7F7C]">{content.infoLabel}</span>
                </div>

                <div
                  aria-hidden="true"
                  className="maadu-grid-patch mt-6 hidden h-28 w-40 opacity-80 lg:block"
                />
              </div>

              <p className="max-w-[180px] text-xs leading-relaxed text-[#7A7F7C]">
                {content.sideCaption}
              </p>
            </div>

            <div className="lg:col-span-7">
              <h2 className="font-sans text-2xl leading-[1.28] font-medium tracking-tight text-[#F4F5F4] sm:text-3xl lg:text-[2.15rem]">
                <span
                  aria-hidden="true"
                  className="mr-2 inline-flex h-7 w-7 translate-y-1 items-center justify-center rounded-full bg-[#B5F71E] text-[#080909]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                {content.manifestoHighlight}{' '}
                <span className="text-[#585D5A]">{content.manifestoMuted}</span>
              </h2>

              <p className="mt-6 max-w-xl text-sm leading-relaxed text-[#9A9E9B]">
                {content.manifestoBody}
              </p>
            </div>

            <div className="flex flex-row items-center justify-between lg:col-span-2 lg:flex-col lg:items-end">
              <a
                href="#layanan"
                className="font-mono text-xs text-[#B5F71E] transition-colors hover:text-[#F4F5F4]"
              >
                [Tentang Kami]
              </a>

              <div
                aria-hidden="true"
                className="relative hidden h-28 w-px bg-white/15 lg:block"
              >
                <span className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#F4F5F4]" />
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* BLOCK 4: 3-Column Bento Proof Strip */}
        <ScrollReveal delay={0.08} className="mt-16">
          <div className="grid gap-5 md:grid-cols-3">
            <div className="relative flex min-h-[240px] flex-col justify-between overflow-hidden border border-white/[0.08] bg-[#111312] p-6">
              <div className="pointer-events-none absolute inset-0 opacity-45">
                <SafeMedia
                  src="/src/assets/images/event_music_festival_1797420172564.jpg"
                  alt="Produksi festival musik"
                  fallbackTitle="Produksi Festival"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080909] via-[#080909]/65 to-[#080909]/35" />
              </div>

              <div className="relative flex justify-end">
                <span className="font-mono text-[11px] text-[#D4D8D5]">[Angka]</span>
              </div>

              <div className="relative flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#B5F71E] font-mono text-xs font-bold text-[#080909]"
                >
                  ✦
                </span>
                <span className="font-mono text-sm tabular-nums text-[#F4F5F4]">
                  {content.bentoLeftStat}
                </span>
              </div>
            </div>

            <div className="flex min-h-[240px] flex-col justify-between bg-[#B5F71E] p-6 text-[#080909]">
              <div className="flex items-center justify-between gap-2">
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#080909] text-[#B5F71E]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </span>
                <span className="font-mono text-[11px] font-medium text-[#080909]/80">
                  {content.bentoCenterLabel}
                </span>
              </div>

              <div>
                <p className="font-display text-5xl tracking-tight tabular-nums sm:text-[3.25rem]">
                  {content.bentoCenterNumber}
                </p>
                <p className="mt-3 max-w-[260px] text-xs leading-relaxed font-medium text-[#080909]/85">
                  {content.bentoCenterCaption}
                </p>
              </div>
            </div>

            <div className="flex min-h-[240px] flex-col items-center justify-center border border-white/[0.08] bg-[#111312] p-7 text-center">
              <p className="font-mono text-xs tabular-nums text-[#D4D8D5]">
                {content.bentoRightRating}
              </p>
              <div className="mt-4 flex items-center gap-2" aria-label={content.bentoRightRating}>
                {[0, 1, 2, 3, 4].map((star) => (
                  <Star
                    key={star}
                    className="h-5 w-5 fill-[#B5F71E] text-[#B5F71E]"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="mt-5 max-w-[240px] text-xs leading-relaxed text-[#9A9E9B]">
                {content.bentoRightCaption}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* BLOCK 5: Centered Kinetic Statement Bridge */}
        <ScrollReveal delay={0.1} className="mt-24 text-center sm:mt-32">
          <div className="mx-auto flex max-w-4xl flex-col items-center">
            <div className="flex items-center -space-x-2">
              {['SN', 'EV', 'CR'].map((code) => (
                <span
                  key={code}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#080909] bg-[#1A1D1C] font-mono text-[10px] text-[#F4F5F4]"
                >
                  {code}
                </span>
              ))}
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#080909] bg-[#F4F5F4] text-[#080909]">
                <Plus className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <h2 className="mt-7 font-display text-3xl leading-[1.22] tracking-[-0.02em] text-[#F4F5F4] sm:text-5xl">
              {content.bridgeTitleLine1}
              <br />
              <span className="text-[#B5F71E]">✳</span> {content.bridgeTitleLine2}
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#9A9E9B]">
              {content.bridgeSubtitle}
            </p>

            <button
              type="button"
              onClick={onStartProject}
              className="mt-7 inline-flex min-h-[42px] items-center gap-2 font-mono text-xs text-[#B5F71E] transition-colors hover:text-[#F4F5F4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B5F71E]"
            >
              <span aria-hidden="true">✦</span>
              <span>{content.bridgeCta}</span>
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
