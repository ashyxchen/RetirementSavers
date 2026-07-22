import Link from "next/link";

const tiers = [
  {
    name: "Savings Map Basic",
    price: "$39",
    period: "/month",
    blurb: "Full withdrawal sequencing, tax threshold alerts, and scenario modeling.",
    points: [
      "Multi-account drawdown timeline",
      "Rule of 55 & early-penalty flags",
      "ACA MAGI alerts",
      "Up to 3 saved scenarios",
    ],
    cta: "Start with Basic",
    featured: false,
  },
  {
    name: "Savings Map Pro",
    price: "$79",
    period: "/month",
    blurb: "Advanced sequencing, personalized tax optimization, and ACA subsidy management.",
    points: [
      "Everything in Basic",
      "Roth conversion planner",
      "Unlimited scenarios",
      "Advisor-ready export",
    ],
    cta: "Go Pro",
    featured: true,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="section-pad bg-forest-deep text-white">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-3xl md:text-4xl">
          Pricing that beats one advisor hour.
        </h2>
        <p className="mt-4 max-w-xl text-white/75">
          Early retirees buy on a single demo. Fee-only planners license Deccum
          instead of building sequencing tools from scratch.
        </p>
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-xl p-8 ${
                tier.featured
                  ? "bg-white text-ink"
                  : "border border-white/20 bg-white/5"
              }`}
            >
              <p
                className={`text-sm font-medium ${
                  tier.featured ? "text-copper" : "text-copper-soft"
                }`}
              >
                {tier.name}
              </p>
              <p className="mt-3 font-display text-5xl">
                {tier.price}
                <span className="text-lg opacity-60">{tier.period}</span>
              </p>
              <p
                className={`mt-3 ${
                  tier.featured ? "text-ink-soft" : "text-white/70"
                }`}
              >
                {tier.blurb}
              </p>
              <ul className="mt-6 space-y-2 text-sm">
                {tier.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span
                      className={tier.featured ? "text-forest" : "text-sage"}
                    >
                      ✓
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <Link
                href="/planner"
                className={`mt-8 inline-flex w-full items-center justify-center rounded-md px-4 py-3 font-semibold transition ${
                  tier.featured
                    ? "bg-copper text-white hover:bg-[#b35c2f]"
                    : "bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-white/50">
          Free lead magnet: Retirement Drawdown Guide (PDF) on Rule of 55 and ACA
          subsidies — try the planner to see the live version.
        </p>
      </div>
    </section>
  );
}
