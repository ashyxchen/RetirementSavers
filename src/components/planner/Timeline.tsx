"use client";

import { ACCOUNT_COLORS, ACCOUNT_LABELS } from "@/lib/defaults";
import { formatCurrency } from "@/lib/format";
import type { YearProjection } from "@/lib/types";

export function Timeline({ years }: { years: YearProjection[] }) {
  // Show every year but denser — sample if very long
  const display =
    years.length > 40
      ? years.filter((_, i) => i % 2 === 0 || years[i].alerts.some((a) => a.severity === "danger"))
      : years;

  return (
    <div className="overflow-x-auto pb-2">
      <div className="mb-3 h-1.5 w-full rounded-full timeline-rail opacity-80" />
      <div className="flex min-w-max gap-2">
        {display.map((y) => {
          const danger = y.alerts.some((a) => a.severity === "danger");
          const warn = y.alerts.some((a) => a.severity === "warn");
          const color =
            ACCOUNT_COLORS[y.primarySource] ?? ACCOUNT_COLORS.shortfall;
          return (
            <div
              key={y.age}
              className={`w-[88px] shrink-0 rounded-lg border px-2 py-2 transition ${
                danger
                  ? "border-danger/40 bg-danger/5"
                  : warn
                    ? "border-warn/40 bg-warn/5"
                    : "border-[var(--line)] bg-white/50"
              }`}
              title={y.alerts.map((a) => a.message).join(" · ")}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-ink">{y.age}</span>
                {(danger || warn) && (
                  <span
                    className={`h-2 w-2 rounded-full ${
                      danger ? "bg-danger" : "bg-warn"
                    }`}
                  />
                )}
              </div>
              <div
                className="mt-2 h-1.5 rounded-full"
                style={{ background: color }}
              />
              <p className="mt-2 text-[10px] leading-tight text-ink-soft">
                {ACCOUNT_LABELS[y.primarySource] ?? y.primarySource}
              </p>
              <p className="mt-1 text-[11px] font-medium text-ink">
                {formatCurrency(y.totalWithdrawn + y.socialSecurity + y.pensionIncome, true)}
              </p>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-ink-soft">
        Hover a year for alerts. Red outline = penalty or ACA cliff risk.
      </p>
    </div>
  );
}
