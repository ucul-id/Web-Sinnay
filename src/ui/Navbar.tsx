import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { DEFAULT_SITE_SETTINGS, type SiteBranding } from '../types/siteSettings';
import { resolveSafeImageSrc } from './SafeMedia';

interface NavbarProps {
  branding?: SiteBranding;
  onStartProject: () => void;
}

const NAV_LINKS = [
  { href: '#tentang', label: 'Tentang' },
  { href: '#layanan', label: 'Layanan' },
  { href: '#karya', label: 'Karya' },
  { href: '#testimoni', label: 'Testimoni' },
];

export function Navbar({
  branding = DEFAULT_SITE_SETTINGS.branding,
  onStartProject,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoErrorSrc, setLogoErrorSrc] = useState<string | null>(null);

  const resolvedLogo = branding.logoUrl ? resolveSafeImageSrc(branding.logoUrl) : '';
  const showLogo = Boolean(resolvedLogo) && logoErrorSrc !== resolvedLogo;

  const handleMobileNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#080909]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-5 py-4 sm:px-10">
        {/* Zone 1: Dynamic Logo + Brand Wordmark */}
        <a
          href="#beranda"
          className="inline-flex items-center gap-2.5 font-sans text-sm font-medium tracking-wide text-[#F4F5F4] whitespace-nowrap shrink-0 transition-colors hover:text-[#B5F71E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B5F71E]"
        >
          {showLogo ? (
            <img
              src={resolvedLogo}
              alt={branding.navbarTitle || branding.siteName}
              referrerPolicy="no-referrer"
              onError={() => setLogoErrorSrc(resolvedLogo)}
              className="h-7 w-auto max-w-[120px] object-contain"
            />
          ) : null}
          <span>{branding.navbarTitle || branding.siteName}</span>
        </a>

        {/* Zone 2: 4 Clean Single-line Navigation Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-xs font-medium text-[#7A7F7C] md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F5F4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B5F71E]"
            >
              {link.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#B5F71E] transition-transform duration-200 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action in Bracketed Style + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartProject}
            className="hidden min-h-[40px] items-center font-mono text-xs text-[#B5F71E] whitespace-nowrap shrink-0 transition-colors hover:text-[#F4F5F4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B5F71E] md:inline-flex"
          >
            [Hubungi Kami]
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 items-center justify-center border border-white/12 text-[#F4F5F4] transition-colors hover:border-[#B5F71E] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-white/[0.08] bg-[#0D0F0E] px-5 py-5 md:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => handleMobileNavClick(link.href)}
                  className="flex min-h-[44px] items-center justify-between border-b border-white/[0.06] text-left text-sm font-medium text-[#F4F5F4] transition-colors hover:text-[#B5F71E]"
                >
                  <span>{link.label}</span>
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onStartProject();
              }}
              className="mt-5 flex min-h-[44px] w-full items-center justify-center bg-[#B5F71E] font-mono text-xs font-medium text-[#080909]"
            >
              [Hubungi Kami]
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
