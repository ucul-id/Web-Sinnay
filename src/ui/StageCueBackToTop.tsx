import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Creative "STAGE CUE // LIFT TO 00" Back-to-Top controller inspired by
 * live-production rigging & lighting fader consoles.
 * Shows live scroll depth (00–100%), elevates a chartreuse light beam on launch,
 * and smoothly glides the viewport back to the top.
 */
export function StageCueBackToTop() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      setVisible(scrollTop > 320);
      setProgress(Math.round(ratio * 100));

      if (scrollTop < 40) {
        setLaunching(false);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleLaunch = () => {
    setLaunching(true);
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    window.setTimeout(() => setLaunching(false), 900);
  };

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 20 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed right-5 bottom-6 z-40 sm:right-8 sm:bottom-8"
        >
          {/* Upward Theatrical Stage Beam during Launch */}
          <AnimatePresence>
            {launching && !prefersReducedMotion ? (
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0.9, scaleY: 0.2, y: 0 }}
                animate={{ opacity: 0, scaleY: 1.8, y: -140 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute right-1/2 bottom-full h-36 w-8 translate-x-1/2 origin-bottom bg-gradient-to-t from-[#B5F71E]/60 via-[#B5F71E]/20 to-transparent blur-[2px]"
              />
            ) : null}
          </AnimatePresence>

          <button
            type="button"
            onClick={handleLaunch}
            aria-label={`Kembali ke atas halaman (${progress}% dibaca)`}
            className="group relative flex items-center gap-3 border border-white/[0.14] bg-[#0B0D0C]/95 p-2 pr-3.5 text-left backdrop-blur-md transition-colors hover:border-[#B5F71E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5F71E]"
          >
            {/* Vertical Stage Fader Rig Meter */}
            <div className="relative flex h-12 w-9 flex-col items-center justify-between border border-white/[0.1] bg-[#080909] py-1.5">
              {/* Rising Lime Fader Fill */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 bg-[#B5F71E]/20 transition-[height] duration-150"
                style={{ height: `${progress}%` }}
              />
              {/* Fader Needle Line */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0.5 h-[2px] bg-[#B5F71E] transition-[bottom] duration-150"
                style={{ bottom: `calc(${progress}% - 1px)` }}
              />
              <ArrowUp
                className={`relative z-10 h-3.5 w-3.5 text-[#B5F71E] transition-transform duration-300 group-hover:-translate-y-0.5 ${
                  launching ? '-translate-y-1.5 scale-110' : ''
                }`}
                aria-hidden="true"
              />
              <span className="relative z-10 font-mono text-[9px] font-medium tabular-nums text-[#F4F5F4]">
                {String(progress).padStart(2, '0')}
              </span>
            </div>

            {/* Cue Label */}
            <div className="hidden flex-col sm:flex">
              <span className="font-mono text-[9px] tracking-[0.18em] text-[#B5F71E] uppercase">
                {launching ? 'LIFTING...' : 'STAGE CUE 00'}
              </span>
              <span className="mt-0.5 font-display text-[11px] tracking-tight text-[#F4F5F4] transition-colors group-hover:text-[#B5F71E]">
                Naik ke Atas
              </span>
            </div>
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
