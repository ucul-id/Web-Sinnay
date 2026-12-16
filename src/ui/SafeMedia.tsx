import { useState } from 'react';

const LOCAL_ASSET_MAP = import.meta.glob<string>('/src/assets/images/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

export function resolveSafeImageSrc(src: string): string {
  if (!src) return '';
  return LOCAL_ASSET_MAP[src] ?? src;
}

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
  const resolvedSrc = resolveSafeImageSrc(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasError = !resolvedSrc || failedSrc === resolvedSrc;

  return (
    <div className={`relative overflow-hidden bg-[#111319] ${className}`}>
      {!hasError ? (
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setFailedSrc(resolvedSrc)}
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
