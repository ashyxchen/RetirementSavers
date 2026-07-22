const features = [
  {
    title: "Rule of 55 mechanics",
    body: "Model penalty-free access to the employer plan you left at or after 55 — and flag draws that still get hit.",
  },
  {
    title: "ACA subsidy guardrails",
    body: "Keep MAGI under your healthcare threshold. Red zones appear the year a withdrawal would cost the subsidy.",
  },
  {
    title: "Roth conversion windows",
    body: "Fill leftover room under the ACA ceiling with conversions before Medicare, without starving the spending plan.",
  },
  {
    title: "Social Security timing",
    body: "Bridge spending until your claim age, then watch withdrawal pressure drop on the timeline.",
  },
];

export function Features() {
  return (
    <section className="section-pad">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-3xl text-ink md:text-4xl">
          Built for early corporate exits.
        </h2>
        <p className="mt-4 max-w-xl text-ink-soft">
          Broad retirement calculators skip the sequencing pain. Deccum starts
          there.
        </p>
        <div className="mt-14 grid gap-10 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="border-t border-[var(--line)] pt-6">
              <h3 className="font-display text-xl text-ink">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
