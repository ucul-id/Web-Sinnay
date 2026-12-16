interface DualMarqueeProps {
  topItems: string[];
  bottomItems: string[];
}

/**
 * Dual-direction infinite marquee running strictly on GPU translate3d:
 * crisp dark technical track paired with Maadu's signature flat neon-lime ticker ribbon.
 */
export function DualMarquee({ topItems, bottomItems }: DualMarqueeProps) {
  return (
    <section
      aria-label="Klien dan disiplin produksi"
      className="marquee-track relative overflow-hidden select-none"
    >
      {/* Track 1: Subtle Monochrome Dark Track (Leftward) */}
      <div className="relative border-y border-white/[0.08] bg-[#0B0C0C] py-3.5 text-[#585D5A]">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0B0C0C] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0B0C0C] to-transparent sm:w-28" />

        <div className="flex w-max animate-marquee-left items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
              {topItems.map((item, idx) => (
                <div key={`${dup}-${idx}`} className="flex items-center">
                  <span className="px-7 font-display text-xs tracking-[0.06em] text-[#7A7F7C] transition-colors hover:text-[#F4F5F4] sm:text-sm">
                    {item}
                  </span>
                  <span className="text-white/15" aria-hidden="true">
                    ◆
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Track 2: Signature Flat Chartreuse Lime Ribbon (Rightward) */}
      <div className="bg-[#B5F71E] py-2 text-[#080909]">
        <div className="flex w-max animate-marquee-right items-center">
          {[0, 1, 2].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup > 0}>
              {bottomItems.map((item, idx) => (
                <div key={`${dup}-${idx}`} className="flex items-center">
                  <span className="px-5 font-mono text-[11px] font-medium tracking-wider uppercase">
                    {item}
                  </span>
                  <span className="text-[10px] opacity-65" aria-hidden="true">
                    ®
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
