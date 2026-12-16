import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { EventProject } from '../../types/event';
import { MagneticButton } from '../../ui/MagneticButton';
import { SafeMedia } from '../../ui/SafeMedia';

interface ProjectDetailModalProps {
  project: EventProject | null;
  onClose: () => void;
  onInquireSimilar: (project: EventProject) => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onInquireSimilar,
}: ProjectDetailModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!project) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080909]/92 p-4 backdrop-blur-md sm:p-8"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-white/15 bg-[#111312]"
          >
            {/* Top Sticky Close Bar */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#111312]/95 px-6 py-4 backdrop-blur-md">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9A9E9B]">
                <span>{project.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{project.location}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#B5F71E]">{project.year}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail proyek"
                className="inline-flex h-10 w-10 items-center justify-center border border-white/12 text-[#F4F5F4] transition-colors hover:border-[#B5F71E] hover:text-[#B5F71E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5F71E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Hero Image */}
            <div className="aspect-[16/9] w-full border-b border-white/[0.08]">
              <SafeMedia
                src={project.imageUrl}
                alt={project.imageAlt}
                fallbackTitle={project.title}
                fallbackSubtitle={project.venue}
                className="h-full w-full"
                priority
              />
            </div>

            {/* Editorial Content */}
            <div className="p-6 sm:p-8">
              <div className="border-b border-white/[0.08] pb-7">
                <p className="font-mono text-xs text-[#B5F71E]">[{project.client}]</p>
                <h2
                  id="project-modal-title"
                  className="mt-3 font-display text-2xl tracking-tight text-[#F4F5F4] sm:text-3xl"
                >
                  {project.title}
                </h2>
                <p className="mt-2 text-sm text-[#9A9E9B]">
                  {project.venue} · {project.attendees}
                </p>
              </div>

              {/* Metrics Row */}
              <div className="grid grid-cols-3 gap-6 border-b border-white/[0.08] py-6">
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="font-display text-2xl tabular-nums text-[#B5F71E] sm:text-3xl">
                      {metric.value}
                    </p>
                    <p className="mt-1.5 text-xs text-[#9A9E9B]">{metric.label}</p>
                  </div>
                ))}
              </div>

              {/* Challenge & Solution */}
              <div className="mt-7 grid gap-8 md:grid-cols-2">
                <div>
                  <h3 className="font-display text-sm text-[#F4F5F4]">Tantangan Produksi</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#9A9E9B]">{project.challenge}</p>
                </div>

                <div>
                  <h3 className="font-display text-sm text-[#F4F5F4]">Pendekatan & Solusi</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#9A9E9B]">{project.solution}</p>
                </div>
              </div>

              {/* Deliverables */}
              <div className="mt-8 border-t border-white/[0.08] pt-6">
                <h3 className="font-mono text-xs text-[#7A7F7C]">[Lingkup Produksi]</h3>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {project.deliverables.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-[#D4D8D5]">
                      <span className="h-1.5 w-1.5 rotate-45 bg-[#B5F71E]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Footer */}
              <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
                <p className="text-sm text-[#9A9E9B]">
                  Merencanakan skala acara serupa untuk brand atau jadwal Anda?
                </p>
                <MagneticButton
                  variant="primary"
                  onClick={() => onInquireSimilar(project)}
                  className="font-mono uppercase"
                >
                  <span>Diskusikan Event Serupa</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
