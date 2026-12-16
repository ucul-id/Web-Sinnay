import { useState } from 'react';
import { ArrowUp, Grid2x2, Plus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ScrollReveal } from '../motion/ScrollReveal';
import type { EventProject } from '../types/event';
import { SafeMedia } from '../ui/SafeMedia';

interface ProcessSectionProps {
  events: EventProject[];
  onOpenProject: (project: EventProject) => void;
}

interface ClientTestimonial {
  highlightQuote: string;
  continuationQuote: string;
  name: string;
  role: string;
  initials: string;
}

const TESTIMONIALS: ClientTestimonial[] = [
  {
    highlightQuote: 'Kreativitas spasial dan profesionalisme mereka melampaui',
    continuationQuote:
      'seluruh ekspektasi tim kami. Panggung dan aktivasi brand kami belum pernah tampil sekuat ini.',
    name: 'Nadia Kusuma',
    role: 'Head of Brand Experience, Aetheria',
    initials: 'NK',
  },
  {
    highlightQuote: 'Satu-satunya mitra produksi yang memadukan visi artistik dan',
    continuationQuote:
      'ketepatan teknis arena. Seluruh 420+ cue pencahayaan berjalan mulus di hadapan 16.500 penonton.',
    name: 'Dimas Prawira',
    role: 'Festival Director, Suara Nusantara Live',
    initials: 'DP',
  },
  {
    highlightQuote: 'Konferensi eksekutif kami terasa seperti pertunjukan kelas dunia',
    continuationQuote:
      'dengan layar lengkung 26 meter dan siaran 4K ke 14 negara tanpa satu pun jeda teknis.',
    name: 'Sinta Wijaya',
    role: 'VP of Corporate Events, Nusantara Summit',
    initials: 'SW',
  },
];

/**
 * Exact Maadu Blocks 7 & 8:
 * - Two-tone Testimonial Stage with vertical diamond hairline & 01/03 [Next] control
 * - 2-Column Split: "Proyek Kami" interactive showcase + "Inti Kami" 300% scale block
 */
export function ProcessSection({ events, onOpenProject }: ProcessSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [projectSlideIdx, setProjectSlideIdx] = useState(0);

  const currentTestimonial = TESTIMONIALS[testimonialIdx];
  const currentProject = events[projectSlideIdx % Math.max(1, events.length)];
  const projectProgress =
    events.length > 1 ? (projectSlideIdx / (events.length - 1)) * 100 : 50;

  const handleNextTestimonial = () => {
    setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const cycleProject = (dir: -1 | 1) => {
    if (!events.length) return;
    setProjectSlideIdx((prev) => (prev + dir + events.length) % events.length);
  };

  return (
    <section id="testimoni" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        {/* BLOCK 7: Exact Maadu Two-Tone Testimonial Stage */}
        <ScrollReveal>
          <div className="grid gap-10 py-10 lg:grid-cols-12">
            {/* Left Vertical Diamond Hairline + Pixel Grid Patch */}
            <div className="relative hidden items-center lg:col-span-3 lg:flex">
              <div
                aria-hidden="true"
                className="maadu-grid-patch absolute inset-y-0 left-4 w-40 opacity-75"
              />
              <div aria-hidden="true" className="relative ml-4 h-44 w-px bg-white/15">
                <span className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#F4F5F4]" />
              </div>
            </div>

            {/* Center Quote & Author */}
            <div className="lg:col-span-6">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#B5F71E] font-display text-sm text-[#080909]"
              >
                “
              </span>

              <div className="mt-6 min-h-[170px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTestimonial.name}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <blockquote className="font-sans text-xl leading-[1.35] font-medium tracking-tight sm:text-2xl lg:text-[1.75rem]">
                      <span className="text-[#F4F5F4]">{currentTestimonial.highlightQuote} </span>
                      <span className="text-[#585D5A]">{currentTestimonial.continuationQuote}</span>
                    </blockquote>

                    <div className="mt-8">
                      <p className="text-sm font-medium text-[#F4F5F4]">
                        {currentTestimonial.name}
                      </p>
                      <p className="mt-1 text-xs text-[#7A7F7C]">{currentTestimonial.role}</p>

                      <span className="mt-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#151817] font-mono text-[11px] text-[#B5F71E]">
                        {currentTestimonial.initials}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Right Counter 01 / 03 + [Next] Control */}
            <div className="flex flex-row items-center justify-between lg:col-span-3 lg:flex-col lg:items-end">
              <p className="font-mono text-2xl tabular-nums text-[#F4F5F4]">
                {String(testimonialIdx + 1).padStart(2, '0')}
                <span className="ml-1 text-xs text-[#585D5A]">
                  /{String(TESTIMONIALS.length).padStart(2, '0')}
                </span>
              </p>

              <button
                type="button"
                onClick={handleNextTestimonial}
                className="min-h-[40px] font-mono text-xs text-[#B5F71E] transition-colors hover:text-[#F4F5F4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B5F71E]"
              >
                [Next]
              </button>

              <div className="hidden items-center -space-x-2 lg:flex">
                {TESTIMONIALS.map((item, idx) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setTestimonialIdx(idx)}
                    aria-label={`Lihat testimoni ${item.name}`}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[10px] transition-colors ${
                      idx === testimonialIdx
                        ? 'border-[#B5F71E] bg-[#B5F71E] text-[#080909]'
                        : 'border-white/15 bg-[#151817] text-[#9A9E9B] hover:border-white/40'
                    }`}
                  >
                    {item.initials}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* BLOCK 8: Exact Maadu 2-Column Split ("Proyek Kami" + "Inti Kami 300%") */}
        <ScrollReveal delay={0.08} className="mt-16">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Panel: "Proyek Kami" Tall Architectural Showcase */}
            <div className="flex flex-col justify-between border border-white/[0.08] bg-[#111312] p-6 sm:p-7 lg:col-span-6">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#B5F71E] text-[#080909]"
                >
                  <Grid2x2 className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-[#F4F5F4]">Proyek Kami</span>
              </div>

              {currentProject ? (
                <button
                  type="button"
                  onClick={() => onOpenProject(currentProject)}
                  data-cursor="project"
                  data-cursor-label="Detail"
                  className="group relative my-6 block w-full overflow-hidden border border-white/[0.08] bg-[#080909] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5F71E]"
                >
                  <div className="aspect-[4/3.6] w-full overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentProject.id}
                        initial={prefersReducedMotion ? false : { opacity: 0.35, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0.35 }}
                        transition={{ duration: 0.35 }}
                        className="h-full w-full"
                      >
                        <SafeMedia
                          src={currentProject.imageUrl}
                          alt={currentProject.imageAlt}
                          fallbackTitle={currentProject.title}
                          fallbackSubtitle={currentProject.venue}
                          className="h-full w-full"
                          imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080909]/90 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                    <div>
                      <p className="font-mono text-[10px] text-[#B5F71E]">
                        {currentProject.categoryLabel}
                      </p>
                      <p className="mt-1 font-display text-lg text-[#F4F5F4] transition-colors group-hover:text-[#B5F71E]">
                        {currentProject.title}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-[#9A9E9B]">
                      {currentProject.location}
                    </span>
                  </div>
                </button>
              ) : null}

              {/* Bottom [Prev] ──────◆────── [Next] Track */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => cycleProject(-1)}
                  className="min-h-[36px] font-mono text-[11px] text-[#9A9E9B] transition-colors hover:text-[#B5F71E]"
                >
                  [Prev]
                </button>
                <div className="relative h-px flex-1 bg-white/15" aria-hidden="true">
                  <span
                    className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#F4F5F4] transition-all duration-300"
                    style={{ left: `${projectProgress}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => cycleProject(1)}
                  className="min-h-[36px] font-mono text-[11px] text-[#F4F5F4] transition-colors hover:text-[#B5F71E]"
                >
                  [Next]
                </button>
              </div>
            </div>

            {/* Right Panel: "Inti Kami" Two-Tone Impact + 300% Scale Block */}
            <div className="flex flex-col justify-between border border-white/[0.08] bg-[#111312] p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#B5F71E] text-[#080909]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-xs font-medium text-[#F4F5F4]">Inti Kami</span>
                </div>

                <div className="mt-10 grid gap-4 sm:grid-cols-12">
                  <span className="font-mono text-xs tabular-nums text-[#7A7F7C] sm:col-span-3">
                    2025
                  </span>
                  <div className="sm:col-span-9">
                    <h3 className="font-sans text-2xl leading-[1.3] font-medium tracking-tight sm:text-[1.75rem]">
                      <span className="text-[#F4F5F4]">
                        Brand yang bermitra bersama kami meningkatkan dampak acara hingga 3 kali
                        lipat melalui{' '}
                      </span>
                      <span className="text-[#585D5A]">
                        desain panggung strategis & gaya visual yang kuat
                      </span>
                    </h3>

                    <p className="mt-7 text-xs leading-relaxed text-[#9A9E9B]">
                      Peningkatan rata-rata durasi kunjungan audiens, jangkauan liputan media, dan
                      ketepatan produksi di seluruh proyek konser, aktivasi, serta konferensi.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-12">
                <div className="relative h-px w-full bg-white/[0.12]" aria-hidden="true">
                  <span className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#F4F5F4]" />
                </div>

                <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#B5F71E] text-[#080909]"
                    >
                      <ArrowUp className="h-5 w-5" />
                    </span>
                    <span className="text-xs text-[#9A9E9B]">Skala dampak hingga</span>
                  </div>

                  <p className="font-display text-4xl leading-none tracking-tight tabular-nums text-[#F4F5F4] sm:text-5xl">
                    300<span className="outline-volt-text ml-0.5">%</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
