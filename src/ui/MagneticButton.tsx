import { useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  strength?: number;
}

/**
 * Interactive button with subtle magnetic pointer pull (<= 10px) and sharp Maadu geometry.
 */
export function MagneticButton({
  children,
  variant = 'primary',
  strength = 0.22,
  className = '',
  disabled,
  onClick,
  type = 'button',
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 360, damping: 22, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 360, damping: 22, mass: 0.4 });

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || disabled || !ref.current) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const offsetX = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (event.clientY - (rect.top + rect.height / 2)) * strength;
    rawX.set(Math.max(-10, Math.min(10, offsetX)));
    rawY.set(Math.max(-8, Math.min(8, offsetY)));
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const variantClasses =
    variant === 'primary'
      ? 'bg-[#B5F71E] text-[#080909] hover:bg-[#C8FF45] font-semibold'
      : variant === 'secondary'
        ? 'border border-white/15 bg-[#111312] text-[#F4F5F4] hover:border-[#B5F71E] hover:text-[#B5F71E] font-medium'
        : 'text-[#B5F71E] hover:text-[#F4F5F4] font-mono';

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={prefersReducedMotion ? undefined : { x, y }}
      whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.14 }}
      className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[2px] px-5 py-2.5 text-xs tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5F71E] disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
