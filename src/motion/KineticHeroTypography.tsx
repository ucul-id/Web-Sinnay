import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

export interface KineticLine {
  text: string;
  superscript?: string;
}

interface KineticHeroTypographyProps {
  lines: KineticLine[];
  className?: string;
}

/**
 * Wide geometric Michroma display headline with subtle mouse-driven horizontal parallax,
 * echoing the iconic "Maadu. Agency" wordmark lockup with kinetic depth.
 */
export function KineticHeroTypography({
  lines,
  className = '',
}: KineticHeroTypographyProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 115, damping: 24, mass: 0.55 });
  const smoothY = useSpring(pointerY, { stiffness: 115, damping: 24, mass: 0.55 });

  const shiftPositiveX = useTransform(smoothX, [-1, 1], [-12, 12]);
  const shiftNegativeX = useTransform(smoothX, [-1, 1], [12, -12]);
  const shiftSubtleY = useTransform(smoothY, [-1, 1], [-4, 4]);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const normalizedX = (event.clientX / window.innerWidth) * 2 - 1;
      const normalizedY = (event.clientY / window.innerHeight) * 2 - 1;
      pointerX.set(Math.max(-1, Math.min(1, normalizedX)));
      pointerY.set(Math.max(-1, Math.min(1, normalizedY)));
    };

    const handlePointerLeave = () => {
      pointerX.set(0);
      pointerY.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [prefersReducedMotion, pointerX, pointerY]);

  return (
    <h1
      ref={containerRef}
      className={`font-display text-[clamp(2.2rem,4.1vw,3.65rem)] font-normal leading-[1.16] tracking-[-0.02em] text-[#F4F5F4] ${className}`}
    >
      {lines.map((line, index) => {
        const xMotion = prefersReducedMotion
          ? 0
          : index % 2 === 0
            ? shiftPositiveX
            : shiftNegativeX;

        return (
          <span key={line.text} className="block overflow-visible py-0.5">
            <motion.span
              className="inline-flex items-start gap-2 will-change-transform"
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      x: xMotion,
                      y: shiftSubtleY,
                    }
              }
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: index * 0.09,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <span>{line.text}</span>
              {line.superscript ? (
                <span className="mt-1 font-mono text-[11px] tracking-normal text-[#9A9E9B]">
                  {line.superscript}
                </span>
              ) : null}
            </motion.span>
          </span>
        );
      })}
    </h1>
  );
}
