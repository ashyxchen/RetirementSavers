import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] px-5 py-10 md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-2xl text-ink">Deccum</p>
          <p className="mt-2 max-w-sm text-sm text-ink-soft">
            Educational modeling only — not tax, legal, or investment advice.
            Rules and thresholds simplify real IRS and ACA mechanics.
          </p>
        </div>
        <Link href="/planner" className="text-sm font-medium text-forest hover:underline">
          Open the planner →
        </Link>
      </div>
    </footer>
  );
}
