import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, type SiteBranding } from '../types/siteSettings';
import { resolveSafeImageSrc } from './SafeMedia';

interface FooterProps {
  branding?: SiteBranding;
  onOpenAdmin?: () => void;
}

export function Footer({
  branding = DEFAULT_SITE_SETTINGS.branding,
  onOpenAdmin,
}: FooterProps) {
  const [logoErrorSrc, setLogoErrorSrc] = useState<string | null>(null);
  const resolvedLogo = branding.logoUrl ? resolveSafeImageSrc(branding.logoUrl) : '';
  const showLogo = Boolean(resolvedLogo) && logoErrorSrc !== resolvedLogo;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#080909] pt-14 pb-8">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        {/* Top Row: Emblem/Logo + Short Tagline + 3 Compact > LINK Columns */}
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            {showLogo ? (
              <img
                src={resolvedLogo}
                alt={branding.siteName}
                referrerPolicy="no-referrer"
                onError={() => setLogoErrorSrc(resolvedLogo)}
                className="h-8 w-auto max-w-[160px] object-contain"
              />
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#B5F71E] text-[#080909]"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </span>
            )}

            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#9A9E9B]">
              {branding.footerTagline}
            </p>

            <div className="mt-5 flex items-center gap-2">
              {['IG', 'YT', 'LI'].map((social) => (
                <a
                  key={social}
                  href="#kontak"
                  className="inline-flex h-7 w-7 items-center justify-center border border-white/15 bg-[#111312] font-mono text-[10px] text-[#F4F5F4] transition-colors hover:border-[#B5F71E] hover:text-[#B5F71E]"
                >
                  {social}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 font-mono text-[11px] uppercase md:col-span-7">
            <ul className="space-y-2.5 text-[#9A9E9B]">
              <li>
                <a href="#tentang" className="transition-colors hover:text-[#B5F71E]">
                  &gt; Tentang
                </a>
              </li>
              <li>
                <a href="#layanan" className="transition-colors hover:text-[#B5F71E]">
                  &gt; Layanan
                </a>
              </li>
              <li>
                <a href="#karya" className="transition-colors hover:text-[#B5F71E]">
                  &gt; Karya
                </a>
              </li>
            </ul>

            <ul className="space-y-2.5 text-[#9A9E9B]">
              <li>
                <a href="#layanan" className="transition-colors hover:text-[#B5F71E]">
                  &gt; Konser
                </a>
              </li>
              <li>
                <a href="#layanan" className="transition-colors hover:text-[#B5F71E]">
                  &gt; Aktivasi
                </a>
              </li>
              <li>
                <a href="#layanan" className="transition-colors hover:text-[#B5F71E]">
                  &gt; Summit
                </a>
              </li>
            </ul>

            <ul className="space-y-2.5 text-[#9A9E9B]">
              <li>
                <a href="#testimoni" className="transition-colors hover:text-[#B5F71E]">
                  &gt; Testimoni
                </a>
              </li>
              <li>
                <a href="#testimoni" className="transition-colors hover:text-[#B5F71E]">
                  &gt; Inti Kami
                </a>
              </li>
              <li>
                <a href="#kontak" className="transition-colors hover:text-[#B5F71E]">
                  &gt; Kontak
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Wordmark */}
        <div className="mt-12 overflow-hidden pt-4">
          <p
            aria-hidden="true"
            className="text-center font-display text-[clamp(1.35rem,5.05vw,4.35rem)] leading-[1.05] tracking-[-0.02em] text-[#F4F5F4] whitespace-nowrap select-none"
          >
            {branding.footerWordmark || branding.siteName}
          </p>
        </div>

        {/* Bottom Footer Bar with Dynamic Credit, Location, Email, and Admin link */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 font-mono text-[10px] tracking-wider uppercase sm:flex-row">
          <span className="text-[#B5F71E]/80">{branding.footerLocation}</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={scrollToTop}
              className="min-h-[36px] text-[#9A9E9B] transition-colors hover:text-[#B5F71E]"
            >
              Kembali ke Atas
            </button>
            {onOpenAdmin ? (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="min-h-[36px] text-[#787D7A] transition-colors hover:text-[#B5F71E]"
              >
                Admin
              </button>
            ) : null}
          </div>
          <a
            href={`mailto:${branding.footerEmail}`}
            className="text-[#B5F71E]/80 transition-colors hover:text-[#F4F5F4]"
          >
            {branding.footerEmail}
          </a>
        </div>

        {branding.footerCredit ? (
          <p className="mt-4 text-center font-mono text-[10px] text-[#666B68]">
            {branding.footerCredit}
          </p>
        ) : null}
      </div>
    </footer>
  );
}
