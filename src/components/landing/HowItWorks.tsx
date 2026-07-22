const steps = [
  {
    title: "Link every account",
    body: "401(k), Roth, brokerage, pension, HSA — with exit date, Rule of 55 eligibility, and target retirement age.",
  },
  {
    title: "Run the rules engine",
    body: "Withdrawals sequenced by account type, age thresholds, ACA MAGI limits, Roth conversion room, and Social Security start.",
  },
  {
    title: "Read the timeline",
    body: "A color-coded year-by-year map shows which source to tap, projected balances, and red zones for penalties or lost subsidies.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="section-pad bg-mist/60">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-xl font-display text-3xl text-ink md:text-4xl">
          From scattered balances to a single sequence.
        </h2>
        <p className="mt-4 max-w-xl text-ink-soft">
          Scenarios take minutes to build. Change the order — the whole timeline
          reshapes.
        </p>
        <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <li key={step.title}>
              <span className="font-display text-5xl text-forest/30">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-display text-xl text-ink">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
