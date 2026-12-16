import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

interface CursorVariantState {
  active: boolean;
  label: string;
}

/**
 * Custom magnetic cursor running purely on GPU transform/opacity at 60fps.
 * Uses Maadu chartreuse lime (#B5F71E) with crisp jet-black label contrast.
 */
export function MagneticCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorState, setCursorState] = useState<CursorVariantState>({
    active: false,
    label: '',
  });

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const springX = useSpring(rawX, { stiffness: 520, damping: 38, mass: 0.45 });
  const springY = useSpring(rawY, { stiffness: 520, damping: 38, mass: 0.45 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    const mediaQuery = window.matchMedia('(pointer: fine)');
    const updateEnabled = () => setEnabled(mediaQuery.matches);
    updateEnabled();

    mediaQuery.addEventListener('change', updateEnabled);
    return () => mediaQuery.removeEventListener('change', updateEnabled);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-magnetic-cursor');
      return;
    }

    document.body.classList.add('has-magnetic-cursor');

    const handlePointerMove = (event: PointerEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible(true);

      const target = event.target as HTMLElement | null;
      const interactiveEl = target?.closest<HTMLElement>(
        '[data-cursor], a, button, input, select, textarea, [role="button"]',
      );

      if (interactiveEl) {
        const customLabel = interactiveEl.getAttribute('data-cursor-label') ?? '';
        const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(interactiveEl.tagName);
        setCursorState({
          active: !isInput,
          label: customLabel,
        });
      } else {
        setCursorState({ active: false, label: '' });
      }
    };

    const handlePointerLeave = () => setVisible(false);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      document.body.classList.remove('has-magnetic-cursor');
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled || prefersReducedMotion) {
    return null;
  }

  const hasLabel = Boolean(cursorState.label);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[90] hidden md:block"
      style={{
        x: springX,
        y: springY,
      }}
      animate={{
        opacity: visible ? 1 : 0,
      }}
      transition={{ duration: 0.14 }}
    >
      <motion.div
        className="flex items-center justify-center -translate-x-1/2 -translate-y-1/2 rounded-full border will-change-transform"
        animate={{
          scale: hasLabel ? 1 : cursorState.active ? 1.8 : 1,
          width: hasLabel ? 78 : 18,
          height: hasLabel ? 78 : 18,
          backgroundColor: hasLabel
            ? 'rgba(181, 247, 30, 0.96)'
            : cursorState.active
              ? 'rgba(181, 247, 30, 0.16)'
              : 'rgba(244, 245, 244, 0.08)',
          borderColor: hasLabel
            ? 'rgba(181, 247, 30, 1)'
            : cursorState.active
              ? 'rgba(181, 247, 30, 0.9)'
              : 'rgba(244, 245, 244, 0.45)',
        }}
        transition={{
          type: 'spring',
          stiffness: 420,
          damping: 30,
        }}
      >
        {hasLabel ? (
          <span className="px-2 text-center font-mono text-[10px] font-medium tracking-wider text-[#080909] uppercase">
            {cursorState.label}
          </span>
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-[#B5F71E]" />
        )}
      </motion.div>
    </motion.div>
  );
}
