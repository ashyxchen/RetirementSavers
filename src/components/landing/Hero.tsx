import Link from "next/link";

export function Hero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden hero-plane grain text-white">
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-16 pt-28 md:justify-center md:px-8 md:pb-24 md:pt-20">
        <p className="animate-rise font-display text-5xl leading-none tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
          Deccum
        </p>
        <h1 className="animate-rise-delay-1 mt-6 max-w-2xl font-display text-2xl leading-snug text-white/95 sm:text-3xl md:text-4xl">
          Know which account to draw from — every year.
        </h1>
        <p className="animate-rise-delay-2 mt-5 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
          Scattered savings. One exit date. A color-coded withdrawal sequence
          that respects Rule of 55, ACA subsidies, and Social Security timing.
        </p>
        <div className="animate-rise-delay-3 mt-9 flex flex-wrap gap-3">
          <Link href="/planner" className="btn-primary">
            Map your drawdown
          </Link>
          <a href="#how" className="btn-secondary">
            See how sequencing works
          </a>
        </div>
      </div>

      {/* Decorative timeline graphic as visual anchor in hero plane */}
      <svg
        className="pointer-events-none absolute bottom-8 right-0 hidden w-[55%] max-w-xl opacity-80 md:block"
        viewBox="0 0 480 220"
        fill="none"
        aria-hidden
      >
        <path
          d="M20 160 C 80 160, 90 60, 150 60 S 220 170, 280 120 S 360 40, 460 40"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="2.5"
          strokeDasharray="240"
          className="[animation:draw-line_2.2s_ease_forwards]"
        />
        <circle cx="150" cy="60" r="7" fill="#C46B3A" />
        <circle cx="280" cy="120" r="7" fill="#7BA88A" />
        <circle cx="460" cy="40" r="7" fill="#E8A078" />
        <text x="138" y="90" fill="rgba(255,255,255,0.7)" fontSize="11">
          401(k)
        </text>
        <text x="258" y="150" fill="rgba(255,255,255,0.7)" fontSize="11">
          Brokerage
        </text>
        <text x="420" y="70" fill="rgba(255,255,255,0.7)" fontSize="11">
          Roth
        </text>
      </svg>
    </section>
  );
}
