import { useState } from 'react';

interface SafeMediaProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

/**
 * Resilient media wrapper enforcing referrerPolicy="no-referrer" and a polished
 * dark architectural fallback surface so no broken image frame ever appears.
 */
export function SafeMedia({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  className = '',
  imgClassName = '',
  priority = false,
}: SafeMediaProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#111319] ${className}`}>
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col justify-end bg-gradient-to-br from-[#161922] via-[#0D0F14] to-[#08090C] p-6"
        >
          <span className="font-display text-lg font-semibold text-[#F4F4F6]">
            {fallbackTitle}
          </span>
          {fallbackSubtitle ? (
            <span className="mt-1 text-xs text-[#9A9CA6]">{fallbackSubtitle}</span>
          ) : null}
        </div>
      )}
    </div>
  );
}
