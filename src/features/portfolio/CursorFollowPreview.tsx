import { AnimatePresence, motion, type MotionValue, useReducedMotion, useSpring } from 'framer-motion';
import type { EventProject } from '../../types/event';
import { SafeMedia } from '../../ui/SafeMedia';

interface CursorFollowPreviewProps {
  project: EventProject | null;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
}

/**
 * Floating 4:3 photography preview tracking the user's cursor smoothly at 60fps
 * when hovering collapsed showcase rows on desktop viewports.
 */
export function CursorFollowPreview({
  project,
  pointerX,
  pointerY,
}: CursorFollowPreviewProps) {
  const prefersReducedMotion = useReducedMotion();

  const smoothX = useSpring(pointerX, { stiffness: 260, damping: 28, mass: 0.55 });
  const smoothY = useSpring(pointerY, { stiffness: 260, damping: 28, mass: 0.55 });

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-30 hidden lg:block"
      style={{
        x: smoothX,
        y: smoothY,
      }}
    >
      <AnimatePresence mode="wait">
        {project ? (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="-translate-x-1/2 -translate-y-1/2 translate-x-12 overflow-hidden border border-[#B5F71E]/50 bg-[#111312] shadow-2xl shadow-black/80 will-change-transform"
            style={{ width: 310 }}
          >
            <div className="aspect-[4/3] w-full">
              <SafeMedia
                src={project.imageUrl}
                alt={project.imageAlt}
                fallbackTitle={project.title}
                fallbackSubtitle={project.venue}
                className="h-full w-full"
                priority
              />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] bg-[#111312] px-4 py-2.5">
              <span className="truncate text-xs font-medium text-[#F4F5F4]">{project.title}</span>
              <span className="font-mono text-[11px] tabular-nums text-[#B5F71E] shrink-0">
                {project.year}
              </span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
