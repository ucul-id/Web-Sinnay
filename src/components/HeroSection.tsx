import { useState } from 'react';
import { Star } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { KineticHeroTypography } from '../motion/KineticHeroTypography';
import { ScrollReveal } from '../motion/ScrollReveal';
import type { EventProject } from '../types/event';
import { DEFAULT_SITE_SETTINGS, type SitePageContent } from '../types/siteSettings';
import { SafeMedia } from '../ui/SafeMedia';

interface HeroSectionProps {
  featuredEvents: EventProject[];
  content?: SitePageContent['hero'];
  onOpenProject: (project: EventProject) => void;
}

export function HeroSection({
  featuredEvents,
  content = DEFAULT_SITE_SETTINGS.content.hero,
  onOpenProject,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [heroSlide, setHeroSlide] = useState(0);
  const [bestWorkSlide, setBestWorkSlide] = useState(0);

  const heroItems = featuredEvents.slice(0, 4);
  const currentHero = heroItems[heroSlide % Math.max(1, heroItems.length)];
  const currentBestWork = featuredEvents[bestWorkSlide % Math.max(1, featuredEvents.length)];

  const cycleHero = (direction: -1 | 1) => {
    if (!heroItems.length) return;
    setHeroSlide((prev) => (prev + direction + heroItems.length) % heroItems.length);
  };

  const cycleBestWork = (direction: -1 | 1) => {
    if (!featuredEvents.length) return;
    setBestWorkSlide((prev) => (prev + direction + featuredEvents.length) % featuredEvents.length);
  };

  const heroProgressPercent =
    heroItems.length > 1 ? (heroSlide / (heroItems.length - 1)) * 100 : 50;

  return (
    <section id="beranda" className="relative pt-8 pb-10 sm:pt-12 sm:pb-16">
      <div
        aria-hidden="true"
        className="maadu-grid-patch pointer-events-none absolute top-24 left-0 h-56 w-56 opacity-70"
      />
      <div
        aria-hidden="true"
        className="maadu-grid-patch pointer-events-none absolute top-20 right-0 h-64 w-64 opacity-70"
      />

      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        {/* BLOCK 1: 3-Column Hero Composition */}
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Column */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9A9E9B]">
                <Star className="h-3.5 w-3.5 fill-[#B5F71E] text-[#B5F71E]" aria-hidden="true" />
                <span className="font-mono font-medium tabular-nums text-[#F4F5F4]">
                  {content.ratingScore}
                </span>
                <span>{content.ratingLabel}</span>
              </div>

              <KineticHeroTypography
                lines={[
                  { text: content.line1, superscript: content.superscript },
                  { text: content.line2 },
                  { text: content.line3 },
                ]}
                className="mt-4 !text-[clamp(1.85rem,3.2vw,2.85rem)]"
              />

              <div className="mt-8 space-y-3">
                <p className="font-mono text-[11px] tabular-nums text-[#9A9E9B]">
                  {String(heroSlide + 1).padStart(2, '0')}/
                  {String(Math.max(1, heroItems.length)).padStart(2, '0')}
                </p>
                <p className="max-w-[260px] text-xs leading-relaxed text-[#9A9E9B] sm:text-sm">
                  {content.tagline}
                </p>
              </div>
            </div>

            {/* Bottom Client Proof Cluster */}
            <div className="pt-4">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {['SN', 'AE', 'KS'].map((initials) => (
                    <span
                      key={initials}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#080909] bg-[#181B1A] font-mono text-[10px] font-medium text-[#F4F5F4]"
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <span className="font-mono text-xs tabular-nums text-[#F4F5F4]">
                  {content.audienceCount}
                </span>
              </div>
              <p className="mt-2 text-[11px] text-[#7A7F7C]">{content.audienceLabel}</p>
            </div>
          </div>

          {/* Center Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[460px]">
              {currentHero ? (
                <button
                  type="button"
                  onClick={() => onOpenProject(currentHero)}
                  data-cursor="hero"
                  data-cursor-label="Detail"
                  className="group relative block w-full overflow-hidden border border-white/[0.1] bg-[#111312] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5F71E]"
                >
                  <div className="aspect-[4/4.2] w-full overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentHero.id}
                        initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full w-full"
                      >
                        <SafeMedia
                          src={currentHero.imageUrl}
                          alt={currentHero.imageAlt}
                          fallbackTitle={currentHero.title}
                          fallbackSubtitle={currentHero.venue}
                          className="h-full w-full"
                          imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          priority
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080909]/92 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                    <div>
                      <p className="font-mono text-[10px] tracking-wider text-[#B5F71E] uppercase">
                        {currentHero.categoryLabel}
                      </p>
                      <p className="mt-1 font-display text-base text-[#F4F5F4] transition-colors group-hover:text-[#B5F71E]">
                        {currentHero.title}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-[#9A9E9B]">
                      {currentHero.year}
                    </span>
                  </div>
                </button>
              ) : null}

              <div className="mt-5 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => cycleHero(-1)}
                  className="min-h-[36px] font-mono text-[11px] text-[#9A9E9B] transition-colors hover:text-[#B5F71E]"
                >
                  [Prev]
                </button>

                <div className="relative h-px flex-1 bg-white/15" aria-hidden="true">
                  <span
                    className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#F4F5F4] transition-all duration-300"
                    style={{ left: `${heroProgressPercent}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => cycleHero(1)}
                  className="min-h-[36px] font-mono text-[11px] text-[#9A9E9B] transition-colors hover:text-[#B5F71E]"
                >
                  [Next]
                </button>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-3 lg:pl-4">
            <nav aria-label="Pintasan bagian" className="space-y-2 font-mono text-[11px] uppercase">
              <a
                href="#tentang"
                className="block text-[#585D5A] transition-colors hover:text-[#B5F71E]"
              >
                &gt; Tentang Kami
              </a>
              <a
                href="#layanan"
                className="block font-medium text-[#F4F5F4] transition-colors hover:text-[#B5F71E]"
              >
                &gt; Layanan
              </a>
              <a
                href="#karya"
                className="block text-[#585D5A] transition-colors hover:text-[#B5F71E]"
              >
                &gt; Studi Kasus
              </a>
            </nav>

            <div>
              <p className="font-display text-4xl tracking-tight tabular-nums text-[#F4F5F4] sm:text-5xl">
                {content.statNumber}
                <span className="text-[#B5F71E]">+</span>
              </p>
              <p className="mt-2 text-xs text-[#9A9E9B]">{content.statLabel}</p>
            </div>

            <div className="border-t border-white/[0.08] pt-5">
              <p className="font-mono text-[10px] tracking-widest text-[#7A7F7C] uppercase">
                {content.studioLabel}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#9A9E9B]">
                {content.studioDescription}
              </p>
            </div>
          </div>
        </div>

        {/* BLOCK 2: Full-Width "Karya Terbaik" Stage Frame */}
        {currentBestWork ? (
          <ScrollReveal delay={0.08} className="mt-14 sm:mt-16">
            <div className="relative overflow-hidden border border-white/[0.08] bg-[#0D0F0E]">
              <button
                type="button"
                onClick={() => onOpenProject(currentBestWork)}
                data-cursor="showcase"
                data-cursor-label="Lihat"
                className="group relative block aspect-[16/9] w-full text-left sm:aspect-[21/9.5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B5F71E]"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentBestWork.id}
                    initial={prefersReducedMotion ? false : { opacity: 0.3 }}
                    animate={{ opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0.3 }}
                    transition={{ duration: 0.35 }}
                    className="h-full w-full"
                  >
                    <SafeMedia
                      src={currentBestWork.imageUrl}
                      alt={currentBestWork.imageAlt}
                      fallbackTitle={currentBestWork.title}
                      fallbackSubtitle={currentBestWork.venue}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080909]/92 via-[#080909]/25 to-[#080909]/45" />

                <div className="absolute top-5 left-5 flex items-center gap-2 sm:top-7 sm:left-7">
                  <Star className="h-3.5 w-3.5 fill-[#B5F71E] text-[#B5F71E]" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#F4F5F4]">
                    {content.bestWorkLabel}
                  </span>
                  <span className="text-xs text-[#7A7F7C]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-xs text-[#B5F71E]">{currentBestWork.title}</span>
                </div>

                <div className="absolute bottom-5 left-5 max-w-xs sm:bottom-7 sm:left-7">
                  <p className="text-xs leading-relaxed text-[#D4D8D5] sm:text-sm">
                    {content.bestWorkStatement}
                  </p>
                </div>
              </button>

              <div className="absolute right-5 bottom-5 z-10 flex items-center gap-5 sm:right-7 sm:bottom-7">
                <button
                  type="button"
                  onClick={() => cycleBestWork(-1)}
                  className="min-h-[36px] font-mono text-xs text-[#9A9E9B] transition-colors hover:text-[#B5F71E]"
                >
                  [Prev]
                </button>
                <button
                  type="button"
                  onClick={() => cycleBestWork(1)}
                  className="min-h-[36px] font-mono text-xs text-[#F4F5F4] transition-colors hover:text-[#B5F71E]"
                >
                  [Next]
                </button>
              </div>
            </div>
          </ScrollReveal>
        ) : null}

        {/* Partner Logos Row */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-3">
          {content.partners.map((logo) => (
            <span
              key={logo}
              className="font-display text-xs tracking-[0.06em] text-[#4E5350] transition-colors hover:text-[#9A9E9B]"
            >
              {logo}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
