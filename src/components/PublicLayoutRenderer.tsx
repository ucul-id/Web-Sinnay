import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Sparkles, Star } from 'lucide-react';
import { InquirySection } from '../features/inquiry/InquirySection';
import { PortfolioSection } from '../features/portfolio/PortfolioSection';
import { DualMarquee } from '../motion/DualMarquee';
import { ScrollReveal } from '../motion/ScrollReveal';
import type { EventCategoryId, EventProject } from '../types/event';
import type { SiteSettings } from '../types/siteSettings';
import { SafeMedia } from '../ui/SafeMedia';
import { CapabilitiesSection } from './CapabilitiesSection';
import { HeroSection } from './HeroSection';
import { ProcessSection } from './ProcessSection';

interface PublicLayoutRendererProps {
  settings: SiteSettings;
  events: EventProject[];
  isLoadingEvents: boolean;
  preselectedInquiry: { eventType?: string; contextNote?: string };
  onOpenProject: (project: EventProject) => void;
  onStartProject: () => void;
}

/**
 * Renders 5 distinct architectural website layout concepts using the same
 * live SiteSettings content and event portfolio records.
 */
export function PublicLayoutRenderer({
  settings,
  events,
  isLoadingEvents,
  preselectedInquiry,
  onOpenProject,
  onStartProject,
}: PublicLayoutRendererProps) {
  const { layoutPreset, content } = settings;
  const [cinematicSlide, setCinematicSlide] = useState(0);
  const [execFilter, setExecFilter] = useState<EventCategoryId>('all');

  // LAYOUT 01: Kinetic Studio (Default Maadu-inspired composition)
  if (layoutPreset === 'maadu-kinetic') {
    return (
      <main>
        <HeroSection
          featuredEvents={events}
          content={content.hero}
          onOpenProject={onOpenProject}
        />
        <CapabilitiesSection content={content.about} onStartProject={onStartProject} />
        <PortfolioSection
          events={events}
          disciplines={content.disciplines}
          isLoading={isLoadingEvents}
          onOpenProject={onOpenProject}
        />
        <ProcessSection
          events={events}
          testimonials={content.testimonials}
          coreImpact={content.coreImpact}
          onOpenProject={onOpenProject}
        />
        <InquirySection
          content={content.contact}
          preselectedEventType={preselectedInquiry.eventType}
          preselectedContextNote={preselectedInquiry.contextNote}
        />
        <DualMarquee
          topItems={content.marquee.topItems}
          bottomItems={content.marquee.bottomItems}
        />
      </main>
    );
  }

  // LAYOUT 02: Editorial Magazine (Masthead Typography + Split Manifesto + Asymmetrical 2-Col Grid)
  if (layoutPreset === 'editorial-magazine') {
    const leadProject = events[0];
    return (
      <main>
        <section id="beranda" className="border-b border-white/[0.08] pt-12 pb-16 sm:pt-16 sm:pb-24">
          <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-5 font-mono text-[11px] text-[#9A9E9B] uppercase">
              <span>{content.hero.studioLabel}</span>
              <span className="text-[#B5F71E]">
                ★ {content.hero.ratingScore} {content.hero.ratingLabel}
              </span>
              <span>
                {content.hero.statNumber}+ {content.hero.statLabel}
              </span>
            </div>

            <div className="mt-10 grid items-end gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h1 className="font-display text-[clamp(2.25rem,6vw,5.25rem)] leading-[1.04] tracking-[-0.03em] text-[#F4F5F4]">
                  {content.hero.line1}{' '}
                  <span className="text-[#B5F71E]">{content.hero.line2}</span> {content.hero.line3}
                </h1>
              </div>
              <div className="space-y-4 lg:col-span-4 lg:pb-2">
                <p className="text-sm leading-relaxed text-[#A5A9A6]">{content.hero.tagline}</p>
                <button
                  type="button"
                  onClick={onStartProject}
                  className="inline-flex min-h-[42px] items-center gap-2 bg-[#B5F71E] px-5 font-mono text-xs font-semibold text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d]"
                >
                  <span>{content.about.bridgeCta.replace(/[[\]]/g, '')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {leadProject ? (
              <button
                type="button"
                onClick={() => onOpenProject(leadProject)}
                data-cursor-label="Detail"
                className="group relative mt-12 block aspect-[16/8.5] w-full overflow-hidden border border-white/[0.1] bg-[#111312] text-left"
              >
                <SafeMedia
                  src={leadProject.imageUrl}
                  alt={leadProject.imageAlt}
                  fallbackTitle={leadProject.title}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                  priority
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080909]/90 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6 sm:p-8">
                  <div>
                    <p className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
                      {content.hero.bestWorkLabel} · {leadProject.categoryLabel}
                    </p>
                    <p className="mt-1 font-display text-2xl text-[#F4F5F4]">{leadProject.title}</p>
                  </div>
                  <span className="font-mono text-xs text-[#D4D8D5]">
                    {leadProject.venue} · {leadProject.year}
                  </span>
                </div>
              </button>
            ) : null}
          </div>
        </section>

        {/* Split Editorial Manifesto */}
        <section id="tentang" className="border-b border-white/[0.08] py-20 sm:py-28">
          <div className="mx-auto grid max-w-[1360px] gap-12 px-5 sm:px-10 lg:grid-cols-12">
            <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
              <p className="font-mono text-[11px] tracking-widest text-[#B5F71E] uppercase">
                01 / Manifesto Studio
              </p>
              <h2 className="mt-4 font-sans text-3xl leading-[1.25] font-medium tracking-tight text-[#F4F5F4]">
                {content.about.manifestoHighlight}{' '}
                <span className="text-[#5E6360]">{content.about.manifestoMuted}</span>
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-[#9A9E9B]">
                {content.about.manifestoBody}
              </p>
            </div>

            <div id="layanan" className="divide-y divide-white/[0.08] border-y border-white/[0.08] lg:col-span-7">
              {content.disciplines.map((item, idx) => (
                <div key={item.categoryId} className="grid gap-4 py-7 sm:grid-cols-12">
                  <span className="font-mono text-xs text-[#B5F71E] sm:col-span-2">
                    0{idx + 1}
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-xl text-[#F4F5F4]">{item.title}</h3>
                    <p className="mt-1 font-mono text-[10px] tracking-widest text-[#7A7F7C] uppercase">
                      {item.tagline}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-[#9A9E9B] sm:text-sm">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Asymmetrical Magazine Case Studies */}
        <section id="karya" className="py-20 sm:py-28">
          <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] tracking-widest text-[#B5F71E] uppercase">
                  02 / Kurasi Portofolio
                </p>
                <h2 className="mt-2 font-display text-3xl text-[#F4F5F4] sm:text-4xl">
                  Studi Kasus Pilihan
                </h2>
              </div>
              <p className="max-w-sm text-xs text-[#9A9E9B]">{content.hero.bestWorkStatement}</p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              {events.map((project, idx) => (
                <ScrollReveal key={project.id} delay={(idx % 2) * 0.06}>
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    data-cursor-label="Detail"
                    className={`group block w-full border border-white/[0.09] bg-[#0F1110] text-left transition-colors hover:border-[#B5F71E]/60 ${
                      idx % 2 === 1 ? 'md:mt-14' : ''
                    }`}
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeMedia
                        src={project.imageUrl}
                        alt={project.imageAlt}
                        fallbackTitle={project.title}
                        className="h-full w-full"
                        imgClassName="transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between font-mono text-[10px] text-[#B5F71E] uppercase">
                        <span>{project.categoryLabel}</span>
                        <span className="text-[#8B908C]">{project.year}</span>
                      </div>
                      <h3 className="mt-2 font-display text-xl text-[#F4F5F4] transition-colors group-hover:text-[#B5F71E]">
                        {project.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#9A9E9B]">
                        {project.summary}
                      </p>
                    </div>
                  </button>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Editorial Rail */}
        <section id="testimoni" className="border-t border-white/[0.08] py-20">
          <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
            <div className="grid gap-6 md:grid-cols-3">
              {content.testimonials.map((item, idx) => (
                <article
                  key={`${item.name}-${idx}`}
                  className="flex flex-col justify-between border border-white/[0.09] bg-[#0F1110] p-6"
                >
                  <p className="text-sm leading-relaxed text-[#E2E5E3]">
                    “{item.highlightQuote} {item.continuationQuote}”
                  </p>
                  <div className="mt-6 border-t border-white/[0.08] pt-4">
                    <p className="text-xs font-medium text-[#F4F5F4]">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-[#7E8380]">{item.role}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <InquirySection
          content={content.contact}
          preselectedEventType={preselectedInquiry.eventType}
          preselectedContextNote={preselectedInquiry.contextNote}
        />
        <DualMarquee
          topItems={content.marquee.topItems}
          bottomItems={content.marquee.bottomItems}
        />
      </main>
    );
  }

  // LAYOUT 03: Monolith Grid (Architectural Brutalist Index + 3-Col Uniform Plates + Discipline Matrix)
  if (layoutPreset === 'monolith-grid') {
    return (
      <main>
        <section id="beranda" className="border-b border-white/[0.1] pt-12 pb-12">
          <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
            <div className="grid gap-8 border border-white/[0.1] bg-[#0D0F0E] p-7 sm:p-12 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="font-mono text-[11px] tracking-[0.2em] text-[#B5F71E] uppercase">
                  {content.hero.studioLabel} · {content.hero.superscript}
                </p>
                <h1 className="mt-4 font-display text-3xl leading-[1.12] text-[#F4F5F4] sm:text-5xl">
                  {content.hero.line1} {content.hero.line2} {content.hero.line3}
                </h1>
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#9A9E9B]">
                  {content.hero.studioDescription}
                </p>
              </div>
              <div className="flex flex-col justify-between border-t border-white/[0.08] pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <p className="text-xs leading-relaxed text-[#C6CAC7]">{content.hero.tagline}</p>
                <button
                  type="button"
                  onClick={onStartProject}
                  className="mt-6 inline-flex min-h-[44px] w-full items-center justify-between bg-[#B5F71E] px-5 font-mono text-xs font-semibold text-[#080909] uppercase"
                >
                  <span>Mulai Diskusi</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Horizontal Architectural KPI Ribbon */}
            <div className="mt-4 grid grid-cols-2 border border-white/[0.1] bg-[#0B0D0C] md:grid-cols-4">
              <div className="border-r border-b border-white/[0.08] p-5 md:border-b-0">
                <p className="font-mono text-[10px] text-[#7E8380] uppercase">Produksi</p>
                <p className="mt-2 font-display text-2xl text-[#B5F71E] tabular-nums">
                  {content.hero.statNumber}+
                </p>
              </div>
              <div className="border-b border-white/[0.08] p-5 md:border-r md:border-b-0">
                <p className="font-mono text-[10px] text-[#7E8380] uppercase">Audiens</p>
                <p className="mt-2 font-display text-2xl text-[#F4F5F4] tabular-nums">
                  {content.hero.audienceCount}
                </p>
              </div>
              <div className="border-r border-white/[0.08] p-5">
                <p className="font-mono text-[10px] text-[#7E8380] uppercase">Rating</p>
                <p className="mt-2 font-display text-2xl text-[#F4F5F4] tabular-nums">
                  {content.hero.ratingScore}
                </p>
              </div>
              <div className="p-5">
                <p className="font-mono text-[10px] text-[#7E8380] uppercase">Skala Dampak</p>
                <p className="mt-2 font-display text-2xl text-[#B5F71E] tabular-nums">
                  {content.coreImpact.metricValue}%
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Column Monolith Visual Grid */}
        <section id="karya" className="py-20">
          <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
            <div className="mb-8 flex items-center justify-between border-b border-white/[0.1] pb-4">
              <h2 className="font-display text-2xl text-[#F4F5F4]">Indeks Karya Produksi</h2>
              <span className="font-mono text-xs text-[#B5F71E] tabular-nums">
                {String(events.length).padStart(2, '0')} PROYEK
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((project, idx) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onOpenProject(project)}
                  data-cursor-label="Detail"
                  className="group flex flex-col border border-white/[0.1] bg-[#0E100F] text-left transition-colors hover:border-[#B5F71E]"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-mono text-[10px] text-[#8B908C]">
                    <span>IDX-{String(idx + 1).padStart(2, '0')}</span>
                    <span className="text-[#B5F71E]">{project.year}</span>
                  </div>
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <SafeMedia
                      src={project.imageUrl}
                      alt={project.imageAlt}
                      fallbackTitle={project.title}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="font-mono text-[10px] text-[#7E8380] uppercase">
                        {project.categoryLabel}
                      </p>
                      <h3 className="mt-1.5 font-display text-base text-[#F4F5F4] group-hover:text-[#B5F71E]">
                        {project.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs text-[#9A9E9B]">{project.summary}</p>
                    </div>
                    <p className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-[#8B908C]">
                      {project.venue} · {project.location}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Numbered Discipline Matrix */}
        <section id="layanan" className="border-y border-white/[0.08] bg-[#0B0D0C] py-20">
          <div id="tentang" className="mx-auto max-w-[1360px] px-5 sm:px-10">
            <h2 className="max-w-3xl font-display text-2xl leading-snug text-[#F4F5F4] sm:text-3xl">
              {content.about.manifestoHighlight}{' '}
              <span className="text-[#6E7370]">{content.about.manifestoMuted}</span>
            </h2>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {content.disciplines.map((item, idx) => (
                <div
                  key={item.categoryId}
                  className="flex flex-col justify-between border border-white/[0.1] bg-[#080909] p-6"
                >
                  <div>
                    <span className="font-mono text-xs text-[#B5F71E]">0{idx + 1}</span>
                    <h3 className="mt-4 font-display text-lg text-[#F4F5F4]">{item.title}</h3>
                    <p className="mt-3 text-xs leading-relaxed text-[#9A9E9B]">
                      {item.description}
                    </p>
                  </div>
                  <p className="mt-6 border-t border-white/[0.08] pt-3 font-mono text-[10px] text-[#6E7370] uppercase">
                    {item.tagline}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div id="testimoni">
          <ProcessSection
            events={events}
            testimonials={content.testimonials}
            coreImpact={content.coreImpact}
            onOpenProject={onOpenProject}
          />
        </div>
        <InquirySection
          content={content.contact}
          preselectedEventType={preselectedInquiry.eventType}
          preselectedContextNote={preselectedInquiry.contextNote}
        />
      </main>
    );
  }

  // LAYOUT 04: Cinematic Showcase (Full-Viewport Widescreen Stage + Alternating Filmstrip Bands)
  if (layoutPreset === 'cinematic-showcase') {
    const activeHero = events[cinematicSlide % Math.max(1, events.length)];
    return (
      <main>
        <section id="beranda" className="relative min-h-[82vh] border-b border-white/[0.08]">
          {activeHero ? (
            <div className="relative flex min-h-[82vh] flex-col justify-between overflow-hidden">
              <div className="pointer-events-none absolute inset-0">
                <SafeMedia
                  src={activeHero.imageUrl}
                  alt={activeHero.imageAlt}
                  fallbackTitle={activeHero.title}
                  className="h-full w-full"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080909] via-[#080909]/55 to-[#080909]/70" />
              </div>

              <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-end px-5 pt-24 pb-12 sm:px-10">
                <p className="font-mono text-xs tracking-[0.2em] text-[#B5F71E] uppercase">
                  {content.hero.studioLabel} · {activeHero.categoryLabel}
                </p>
                <h1 className="mt-4 max-w-4xl font-display text-4xl leading-[1.08] text-[#F4F5F4] sm:text-6xl">
                  {content.hero.line1} {content.hero.line2} {content.hero.line3}
                </h1>
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#D4D8D5]">
                  {content.hero.tagline}
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-6 border-t border-white/15 pt-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenProject(activeHero)}
                      className="min-h-[42px] bg-[#B5F71E] px-5 font-mono text-xs font-semibold text-[#080909] uppercase"
                    >
                      Lihat {activeHero.title}
                    </button>
                    <button
                      type="button"
                      onClick={onStartProject}
                      className="min-h-[42px] border border-white/25 bg-[#080909]/60 px-5 font-mono text-xs text-[#F4F5F4] uppercase backdrop-blur-xs hover:border-[#B5F71E]"
                    >
                      Hubungi Produksi
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {events.slice(0, 5).map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCinematicSlide(idx)}
                        className={`min-h-[34px] border px-3 font-mono text-[10px] tabular-nums transition-colors ${
                          idx === cinematicSlide % Math.max(1, events.length)
                            ? 'border-[#B5F71E] bg-[#B5F71E] text-[#080909]'
                            : 'border-white/20 bg-[#080909]/70 text-[#D4D8D5] hover:border-white/60'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </section>

        {/* Alternating Filmstrip Bands */}
        <section id="karya" className="py-20">
          <div id="layanan" className="mx-auto max-w-[1360px] space-y-12 px-5 sm:px-10">
            {events.map((project, idx) => (
              <div
                key={project.id}
                className="grid items-center gap-8 border border-white/[0.09] bg-[#0E100F] p-5 sm:p-8 lg:grid-cols-12"
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(project)}
                  data-cursor-label="Lihat"
                  className={`group overflow-hidden border border-white/[0.08] lg:col-span-7 ${
                    idx % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    <SafeMedia
                      src={project.imageUrl}
                      alt={project.imageAlt}
                      fallbackTitle={project.title}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                </button>
                <div className={`space-y-4 lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <p className="font-mono text-[10px] tracking-widest text-[#B5F71E] uppercase">
                    0{idx + 1} · {project.categoryLabel} · {project.year}
                  </p>
                  <h2 className="font-display text-2xl text-[#F4F5F4]">{project.title}</h2>
                  <p className="text-xs leading-relaxed text-[#9A9E9B] sm:text-sm">
                    {project.summary}
                  </p>
                  <p className="font-mono text-[11px] text-[#7E8380]">
                    {project.venue} — {project.attendees}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="inline-flex min-h-[38px] items-center gap-2 font-mono text-xs text-[#B5F71E] uppercase hover:underline"
                  >
                    <span>Buka Studi Kasus</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <CapabilitiesSection content={content.about} onStartProject={onStartProject} />
        <ProcessSection
          events={events}
          testimonials={content.testimonials}
          coreImpact={content.coreImpact}
          onOpenProject={onOpenProject}
        />
        <InquirySection
          content={content.contact}
          preselectedEventType={preselectedInquiry.eventType}
          preselectedContextNote={preselectedInquiry.contextNote}
        />
      </main>
    );
  }

  // LAYOUT 05: Executive Corporate (B2B Structured Hero + 4 Pillar Cards + Filterable Portfolio Deck)
  const execFilteredEvents =
    execFilter === 'all' ? events : events.filter((e) => e.category === execFilter);

  return (
    <main>
      <section id="beranda" className="border-b border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto grid max-w-[1360px] items-center gap-12 px-5 sm:px-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 border border-white/[0.12] bg-[#111312] px-3 py-1.5 font-mono text-[10px] tracking-wider text-[#B5F71E] uppercase">
              <Sparkles className="h-3 w-3" />
              <span>{content.hero.studioLabel}</span>
            </div>
            <h1 className="mt-6 font-display text-3xl leading-[1.15] text-[#F4F5F4] sm:text-5xl">
              {content.hero.line1} {content.hero.line2} {content.hero.line3}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#A5A9A6] sm:text-base">
              {content.hero.studioDescription}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartProject}
                className="inline-flex min-h-[46px] items-center gap-2 bg-[#B5F71E] px-6 font-mono text-xs font-semibold text-[#080909] uppercase transition-colors hover:bg-[#c8ff4d]"
              >
                <span>Konsultasi Proposal</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#karya"
                className="inline-flex min-h-[46px] items-center border border-white/15 px-6 font-mono text-xs text-[#F4F5F4] uppercase transition-colors hover:border-[#B5F71E] hover:text-[#B5F71E]"
              >
                Lihat Portofolio
              </a>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
              <div>
                <p className="font-display text-2xl text-[#B5F71E] tabular-nums">
                  {content.hero.statNumber}+
                </p>
                <p className="mt-1 text-[11px] text-[#8B908C]">{content.hero.statLabel}</p>
              </div>
              <div>
                <p className="font-display text-2xl text-[#F4F5F4] tabular-nums">
                  {content.hero.audienceCount}
                </p>
                <p className="mt-1 text-[11px] text-[#8B908C]">{content.hero.audienceLabel}</p>
              </div>
              <div>
                <p className="flex items-center gap-1 font-display text-2xl text-[#F4F5F4] tabular-nums">
                  <span>{content.hero.ratingScore}</span>
                  <Star className="h-4 w-4 fill-[#B5F71E] text-[#B5F71E]" />
                </p>
                <p className="mt-1 text-[11px] text-[#8B908C]">Kepuasan Klien</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {events[0] ? (
              <button
                type="button"
                onClick={() => onOpenProject(events[0])}
                data-cursor-label="Detail"
                className="group relative block w-full overflow-hidden border border-white/[0.12] bg-[#111312] text-left"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <SafeMedia
                    src={events[0].imageUrl}
                    alt={events[0].imageAlt}
                    fallbackTitle={events[0].title}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                    priority
                  />
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#0F1110] px-5 py-4">
                  <div>
                    <p className="font-mono text-[10px] text-[#B5F71E] uppercase">
                      {events[0].categoryLabel}
                    </p>
                    <p className="mt-0.5 font-display text-sm text-[#F4F5F4]">{events[0].title}</p>
                  </div>
                  <span className="font-mono text-xs text-[#8B908C]">{events[0].venue}</span>
                </div>
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* 4-Pillar Corporate Capabilities */}
      <section id="layanan" className="border-b border-white/[0.08] py-20">
        <div id="tentang" className="mx-auto max-w-[1360px] px-5 sm:px-10">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#B5F71E] uppercase">Pilar Kapabilitas</p>
            <h2 className="mt-3 font-display text-3xl text-[#F4F5F4]">
              {content.about.manifestoHighlight}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#9A9E9B]">
              {content.about.manifestoBody}
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {content.disciplines.map((item, idx) => (
              <div
                key={item.categoryId}
                className="border border-white/[0.1] bg-[#0F1110] p-6"
              >
                <span className="font-mono text-xs text-[#B5F71E]">0{idx + 1}</span>
                <h3 className="mt-3 font-display text-lg text-[#F4F5F4]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#9A9E9B]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filterable Case Study Deck */}
      <section id="karya" className="py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl text-[#F4F5F4] sm:text-3xl">
              Portofolio & Studi Kasus
            </h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  ...content.disciplines.map((d) => ({ id: d.categoryId, label: d.title })),
                ] as Array<{ id: EventCategoryId; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setExecFilter(tab.id)}
                  className={`min-h-[36px] border px-3.5 font-mono text-[10px] uppercase transition-colors ${
                    execFilter === tab.id
                      ? 'border-[#B5F71E] bg-[#B5F71E] text-[#080909]'
                      : 'border-white/[0.12] bg-[#0F1110] text-[#9A9E9B] hover:text-[#F4F5F4]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {execFilteredEvents.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project)}
                className="group flex flex-col border border-white/[0.1] bg-[#0F1110] text-left transition-colors hover:border-[#B5F71E]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <SafeMedia
                    src={project.imageUrl}
                    alt={project.imageAlt}
                    fallbackTitle={project.title}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono text-[10px] text-[#B5F71E] uppercase">
                      {project.categoryLabel} · {project.year}
                    </p>
                    <h3 className="mt-1.5 font-display text-base text-[#F4F5F4]">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs text-[#9A9E9B]">{project.summary}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[10px] text-[#8B908C]">
                    <span>{project.client}</span>
                    <span>{project.attendees}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Strip */}
      <section id="testimoni" className="border-t border-white/[0.08] py-16">
        <div className="mx-auto grid max-w-[1360px] gap-6 px-5 sm:px-10 md:grid-cols-3">
          {content.testimonials.map((t, idx) => (
            <div key={`${t.name}-${idx}`} className="border border-white/[0.09] bg-[#0F1110] p-6">
              <p className="text-xs leading-relaxed text-[#D4D8D5]">
                “{t.highlightQuote} {t.continuationQuote}”
              </p>
              <p className="mt-4 text-xs font-semibold text-[#F4F5F4]">{t.name}</p>
              <p className="text-[11px] text-[#7E8380]">{t.role}</p>
            </div>
          ))}
        </div>
      </section>

      <InquirySection
        content={content.contact}
        preselectedEventType={preselectedInquiry.eventType}
        preselectedContextNote={preselectedInquiry.contextNote}
      />
    </main>
  );
}
