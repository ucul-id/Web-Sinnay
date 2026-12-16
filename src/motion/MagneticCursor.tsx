import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { CursorEffectId } from '../types/siteSettings';

interface MagneticCursorProps {
  effect?: CursorEffectId;
}

/**
 * Zero-delay, ultra-lightweight cursor effect system.
 * Always keeps the native OS cursor active (0ms pointer latency) and runs visual
 * accents directly on GPU transforms via requestAnimationFrame with zero React
 * re-renders during pointer movement.
 */
export function MagneticCursor({ effect = 'precision-ring' }: MagneticCursorProps) {
  const prefersReducedMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  const primaryRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const crosshairXRef = useRef<HTMLDivElement | null>(null);
  const crosshairYRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(pointer: fine)');
    const sync = () => setFinePointer(mediaQuery.matches);
    sync();
    mediaQuery.addEventListener('change', sync);
    return () => mediaQuery.removeEventListener('change', sync);
  }, []);

  // Ensure native cursor is never hidden (eliminates sluggish cursor feel)
  useEffect(() => {
    document.body.classList.remove('has-magnetic-cursor');
  }, []);

  useEffect(() => {
    if (!finePointer || prefersReducedMotion || effect === 'none') {
      return;
    }

    let targetX = -200;
    let targetY = -200;
    let currentX = -200;
    let currentY = -200;
    let visible = false;
    let isInteractive = false;
    let currentLabel = '';
    let rafId = 0;

    const trailPoints = Array.from({ length: 5 }, () => ({ x: -200, y: -200 }));

    const handlePointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        for (const pt of trailPoints) {
          pt.x = targetX;
          pt.y = targetY;
        }
        visible = true;
      }

      if (effect === 'precision-ring' || effect === 'crosshair-tech') {
        const target = event.target as HTMLElement | null;
        const interactiveEl = target?.closest<HTMLElement>(
          '[data-cursor], a, button, [role="button"]',
        );
        isInteractive = Boolean(interactiveEl);
        currentLabel = interactiveEl?.getAttribute('data-cursor-label') ?? '';
      }
    };

    const handlePointerLeave = () => {
      visible = false;
      if (primaryRef.current) primaryRef.current.style.opacity = '0';
      if (crosshairXRef.current) crosshairXRef.current.style.opacity = '0';
      if (crosshairYRef.current) crosshairYRef.current.style.opacity = '0';
      for (const node of trailRefs.current) {
        if (node) node.style.opacity = '0';
      }
    };

    const tick = () => {
      if (visible) {
        if (effect === 'precision-ring') {
          // Very snappy lerp (0.42 per frame) — feels crisp & immediate without jitter
          currentX += (targetX - currentX) * 0.42;
          currentY += (targetY - currentY) * 0.42;

          const node = primaryRef.current;
          if (node) {
            const scale = currentLabel ? 1 : isInteractive ? 1.45 : 1;
            node.style.opacity = '1';
            node.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${scale})`;
            node.dataset.interactive = isInteractive ? 'true' : 'false';
            node.dataset.hasLabel = currentLabel ? 'true' : 'false';
          }
          if (labelRef.current) {
            labelRef.current.textContent = currentLabel;
          }
        } else if (effect === 'stage-spotlight') {
          // Instant follow for stage light beam
          currentX += (targetX - currentX) * 0.55;
          currentY += (targetY - currentY) * 0.55;
          const node = primaryRef.current;
          if (node) {
            node.style.opacity = '1';
            node.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
          }
        } else if (effect === 'crosshair-tech') {
          // Pure 1:1 zero-lag reticle
          const node = primaryRef.current;
          if (node) {
            node.style.opacity = '1';
            node.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${isInteractive ? 1.3 : 1})`;
          }
          if (crosshairXRef.current) {
            crosshairXRef.current.style.opacity = '1';
            crosshairXRef.current.style.transform = `translate3d(0, ${targetY}px, 0)`;
          }
          if (crosshairYRef.current) {
            crosshairYRef.current.style.opacity = '1';
            crosshairYRef.current.style.transform = `translate3d(${targetX}px, 0, 0)`;
          }
        } else if (effect === 'volt-trail') {
          trailPoints[0].x += (targetX - trailPoints[0].x) * 0.6;
          trailPoints[0].y += (targetY - trailPoints[0].y) * 0.6;
          for (let i = 1; i < trailPoints.length; i += 1) {
            trailPoints[i].x += (trailPoints[i - 1].x - trailPoints[i].x) * 0.45;
            trailPoints[i].y += (trailPoints[i - 1].y - trailPoints[i].y) * 0.45;
          }
          for (let i = 0; i < trailPoints.length; i += 1) {
            const node = trailRefs.current[i];
            if (node) {
              const scale = 1 - i * 0.16;
              node.style.opacity = String(0.85 - i * 0.15);
              node.style.transform = `translate3d(${trailPoints[i].x}px, ${trailPoints[i].y}px, 0) translate(-50%, -50%) scale(${scale})`;
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [finePointer, prefersReducedMotion, effect]);

  if (!finePointer || prefersReducedMotion || effect === 'none') {
    return null;
  }

  if (effect === 'stage-spotlight') {
    return (
      <div
        ref={primaryRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[70] hidden h-[340px] w-[340px] rounded-full opacity-0 transition-opacity duration-200 will-change-transform md:block"
        style={{
          background:
            'radial-gradient(circle, rgba(181, 247, 30, 0.11) 0%, rgba(181, 247, 30, 0.03) 38%, rgba(8, 9, 9, 0) 70%)',
        }}
      />
    );
  }

  if (effect === 'crosshair-tech') {
    return (
      <>
        <div
          ref={crosshairXRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 right-0 left-0 z-[70] hidden h-px bg-[#B5F71E]/[0.14] opacity-0 will-change-transform md:block"
        />
        <div
          ref={crosshairYRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 bottom-0 left-0 z-[70] hidden w-px bg-[#B5F71E]/[0.14] opacity-0 will-change-transform md:block"
        />
        <div
          ref={primaryRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[71] hidden h-5 w-5 border border-[#B5F71E]/75 opacity-0 transition-transform duration-75 will-change-transform md:block"
        />
      </>
    );
  }

  if (effect === 'volt-trail') {
    return (
      <>
        {[0, 1, 2, 3, 4].map((index) => (
          <div
            key={index}
            ref={(el) => {
              trailRefs.current[index] = el;
            }}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-[75] hidden h-2.5 w-2.5 rounded-full bg-[#B5F71E] opacity-0 will-change-transform md:block"
          />
        ))}
      </>
    );
  }

  // Default: 'precision-ring' (snappy lightweight halo around native cursor)
  return (
    <div
      ref={primaryRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[80] hidden items-center justify-center rounded-full border border-[#B5F71E]/60 bg-[#B5F71E]/[0.06] opacity-0 transition-[width,height,background-color,border-color,opacity] duration-150 will-change-transform data-[has-label=true]:h-12 data-[has-label=true]:w-12 data-[has-label=true]:border-[#B5F71E] data-[has-label=true]:bg-[#B5F71E]/95 data-[has-label=false]:h-7 data-[has-label=false]:w-7 md:flex"
      data-has-label="false"
      data-interactive="false"
    >
      <span
        ref={labelRef}
        className="font-mono text-[9px] font-semibold tracking-wider text-[#080909] uppercase"
      />
    </div>
  );
}
