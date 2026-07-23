"use client";

import type { YearProjection } from "@/lib/types";

export function AlertsPanel({ years }: { years: YearProjection[] }) {
  const notable = years
    .flatMap((y) =>
      y.alerts
        .filter((a) => a.severity !== "ok" || a.code === "RULE_OF_55" || a.code === "SS_START")
        .map((a) => ({ age: y.age, ...a }))
    )
    .slice(0, 12);

  if (notable.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        No penalty or subsidy conflicts detected in this scenario.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {notable.map((a, i) => (
        <li key={`${a.age}-${a.code}-${i}`} className="flex gap-3 text-sm">
          <span
            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
              a.severity === "danger"
                ? "bg-danger"
                : a.severity === "warn"
                  ? "bg-warn"
                  : "bg-ok"
            }`}
          />
          <div>
            <span className="font-medium text-ink">Age {a.age}</span>
            <p className="text-ink-soft">{a.message}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
