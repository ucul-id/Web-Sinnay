import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { ScrollReveal } from '../../motion/ScrollReveal';
import type { EventCategoryId, EventProject } from '../../types/event';
import { SafeMedia } from '../../ui/SafeMedia';
import { CursorFollowPreview } from './CursorFollowPreview';

interface PortfolioSectionProps {
  events: EventProject[];
  isLoading: boolean;
  onOpenProject: (project: EventProject) => void;
}

interface DisciplineRow {
  categoryId: Exclude<EventCategoryId, 'all'>;
  title: string;
  subtitle: string;
  tagline: string;
  description: string;
}

const DISCIPLINE_ROWS: DisciplineRow[] = [
  {
    categoryId: 'concert-festival',
    title: 'Konser & Festival',
    subtitle: 'Visual panggung skala arena yang menghentikan waktu dan menghidupkan massa.',
    tagline: 'ARENA & OUTDOOR MAINSTAGE',
    description:
      'Merancang struktur panggung monolitik, kalkulasi rigging beban angin, dan ratusan cue pencahayaan timecode untuk pertunjukan ribuan penonton.',
  },
  {
    categoryId: 'brand-activation',
    title: 'Brand Activation',
    subtitle: 'Instalasi ruang dan paviliun merek yang berinteraksi langsung dengan audiens.',
    tagline: 'SPATIAL & LIGHT INSTALLATION',
    description:
      'Mengubah ruang beton maupun venue flagship menjadi pameran interaktif dengan fabrikasi kustom, patung cahaya kinetik, dan tata suara spasial.',
  },
  {
    categoryId: 'conference-summit',
    title: 'Konferensi & Summit',
    subtitle: 'Layar LED panoramik dan siaran langsung multi-kamera dengan presisi teater.',
    tagline: 'EXECUTIVE KEYNOTE & BROADCAST',
    description:
      'Mendukung forum eksekutif dan pembicara global melalui layar lengkung 8K, manajemen konten real-time, dan pipeline siaran tanpa jeda.',
  },
  {
    categoryId: 'fashion-gala',
    title: 'Runway & Gala',
    subtitle: 'Koreografi cahaya editorial, catwalk reflektif, dan jamuan arsitektural.',
    tagline: 'EDITORIAL RUNWAY & VVIP GALA',
    description:
      'Menyatukan lintasan peragaan busana industrial, instalasi gantung kuningan kinetik, dan protokol hospitality untuk malam penghargaan eksklusif.',
  },
];

function MaaduDiamondDivider() {
  return (
    <div className="relative h-px w-full bg-white/[0.1]" aria-hidden="true">
      <span className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#F4F5F4]" />
    </div>
  );
}

/**
 * Exact Maadu Block 6: Expandable Discipline & Portfolio Showcase Rows
 * with centered diamond-node hairline dividers, glowing expanded visual showcase,
 * and cursor-following hover preview on collapsed rows.
 */
export function PortfolioSection({
  events,
  isLoading,
  onOpenProject,
}: PortfolioSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [expandedCategory, setExpandedCategory] =
    useState<Exclude<EventCategoryId, 'all'>>('concert-festival');
  const [hoveredPreview, setHoveredPreview] = useState<EventProject | null>(null);

  const previewX = useMotionValue(-400);
  const previewY = useMotionValue(-400);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    previewX.set(event.clientX + 20);
    previewY.set(event.clientY - 10);
  };

  return (
    <section id="layanan" className="relative py-16 sm:py-24">
      <div
        id="karya"
        className="mx-auto max-w-[1360px] px-5 sm:px-10"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoveredPreview(null)}
      >
        {isLoading ? (
          <div className="space-y-6 py-10" aria-busy="true" aria-label="Memuat karya">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="h-20 animate-pulse bg-[#111312]" />
            ))}
          </div>
        ) : (
          <div>
            {DISCIPLINE_ROWS.map((row) => {
              const isExpanded = expandedCategory === row.categoryId;
              const categoryProjects = events.filter((item) => item.category === row.categoryId);
              const primaryProject = categoryProjects[0] ?? events[0];
              const secondaryProject = categoryProjects[1] ?? events[1] ?? primaryProject;

              return (
                <div key={row.categoryId}>
                  {/* Collapsed Header Row (Maadu Advertising Design / Branding & Identity style) */}
                  {!isExpanded ? (
                    <button
                      type="button"
                      onClick={() => {
                        setHoveredPreview(null);
                        setExpandedCategory(row.categoryId);
                      }}
                      onMouseEnter={() => {
                        if (primaryProject) setHoveredPreview(primaryProject);
                      }}
                      onFocus={() => {
                        if (primaryProject) setHoveredPreview(primaryProject);
                      }}
                      data-cursor="expand"
                      data-cursor-label="Buka"
                      className="group grid w-full items-center gap-4 py-7 text-left transition-colors hover:bg-white/[0.015] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B5F71E] md:grid-cols-12"
                    >
                      <h3 className="font-display text-xl text-[#F4F5F4] transition-colors group-hover:text-[#B5F71E] sm:text-2xl md:col-span-5">
                        {row.title}
                      </h3>

                      <p className="text-xs leading-relaxed text-[#9A9E9B] md:col-span-5">
                        {row.subtitle}
                      </p>

                      <span className="font-mono text-xs text-[#B5F71E] md:col-span-2 md:text-right">
                        [Detail]
                      </span>
                    </button>
                  ) : (
                    /* Expanded Visual Showcase Panel (Exact Maadu "3D Design & Visualization" 3-panel layout!) */
                    <ScrollReveal>
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={row.categoryId}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                          className="grid items-center gap-6 py-10 lg:grid-cols-12 lg:py-14"
                        >
                          {/* Left Visual Plate */}
                          <div className="lg:col-span-4">
                            {primaryProject ? (
                              <button
                                type="button"
                                onClick={() => onOpenProject(primaryProject)}
                                data-cursor="project"
                                data-cursor-label="Detail"
                                className="group relative block w-full overflow-hidden border border-white/[0.1] bg-[#111312] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5F71E]"
                              >
                                <div className="aspect-[4/3.6] w-full overflow-hidden">
                                  <SafeMedia
                                    src={primaryProject.imageUrl}
                                    alt={primaryProject.imageAlt}
                                    fallbackTitle={primaryProject.title}
                                    className="h-full w-full"
                                    imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
                                  />
                                </div>
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#B5F71E]/25 via-[#080909]/60 to-transparent"
                                />
                                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4">
                                  <span className="font-sans text-xs font-medium text-[#F4F5F4]">
                                    {primaryProject.title}
                                  </span>
                                  <span className="font-mono text-[10px] tabular-nums text-[#B5F71E]">
                                    {primaryProject.year}
                                  </span>
                                </div>
                              </button>
                            ) : null}
                          </div>

                          {/* Center Editorial Breakdown */}
                          <div className="lg:col-span-4 lg:px-4">
                            <span
                              aria-hidden="true"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#B5F71E] text-[#080909]"
                            >
                              <Sparkles className="h-4 w-4" />
                            </span>

                            <h3 className="mt-5 font-display text-2xl leading-snug text-[#F4F5F4] sm:text-[1.7rem]">
                              {row.title}
                            </h3>

                            <p className="mt-4 font-mono text-[10px] tracking-widest text-[#7A7F7C] uppercase">
                              {row.tagline}
                            </p>

                            <p className="mt-2.5 text-xs leading-relaxed text-[#9A9E9B] sm:text-sm">
                              {row.description}
                            </p>

                            {primaryProject ? (
                              <div className="mt-6 flex flex-wrap items-center gap-4">
                                <button
                                  type="button"
                                  onClick={() => onOpenProject(primaryProject)}
                                  className="min-h-[38px] font-mono text-xs text-[#B5F71E] transition-colors hover:text-[#F4F5F4]"
                                >
                                  [Detail Kasus]
                                </button>
                                <span className="font-mono text-[11px] tabular-nums text-[#7A7F7C]">
                                  {primaryProject.attendees}
                                </span>
                              </div>
                            ) : null}
                          </div>

                          {/* Right Visual Plate */}
                          <div className="lg:col-span-4">
                            {secondaryProject ? (
                              <button
                                type="button"
                                onClick={() => onOpenProject(secondaryProject)}
                                data-cursor="project"
                                data-cursor-label="Detail"
                                className="group relative block w-full overflow-hidden border border-white/[0.1] bg-[#111312] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5F71E]"
                              >
                                <div className="aspect-[4/3.6] w-full overflow-hidden">
                                  <SafeMedia
                                    src={secondaryProject.imageUrl}
                                    alt={secondaryProject.imageAlt}
                                    fallbackTitle={secondaryProject.title}
                                    className="h-full w-full"
                                    imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
                                  />
                                </div>
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#B5F71E]/25 via-[#080909]/60 to-transparent"
                                />
                                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4">
                                  <span className="font-sans text-xs font-medium text-[#F4F5F4]">
                                    {secondaryProject.title}
                                  </span>
                                  <span className="font-mono text-[10px] tabular-nums text-[#B5F71E]">
                                    {secondaryProject.location}
                                  </span>
                                </div>
                              </button>
                            ) : null}
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </ScrollReveal>
                  )}

                  <MaaduDiamondDivider />
                </div>
              );
            })}
          </div>
        )}

        <CursorFollowPreview
          project={hoveredPreview}
          pointerX={previewX}
          pointerY={previewY}
        />
      </div>
    </section>
  );
}
