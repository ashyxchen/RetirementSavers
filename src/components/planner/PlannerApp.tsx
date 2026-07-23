"use client";

import { startTransition, useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { DEFAULT_PROFILE, SCENARIOS } from "@/lib/defaults";
import { applyScenarioPatch, runDrawdown } from "@/lib/engine";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { Account, PlannerProfile, ScenarioId } from "@/lib/types";
import { DrawdownChart } from "./DrawdownChart";
import { IncomeChart } from "./IncomeChart";
import { Timeline } from "./Timeline";
import { AlertsPanel } from "./AlertsPanel";

function NumberField({
  label,
  value,
  onChange,
  step = 1,
  min,
  max,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input
          className="input-field"
          type="number"
          value={value}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-soft">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}

export function PlannerApp() {
  const [profile, setProfile] = useState<PlannerProfile>(DEFAULT_PROFILE);
  const [scenario, setScenario] = useState<ScenarioId>("balanced");

  const deferred = useDeferredValue(profile);

  const plan = useMemo(
    () =>
      runDrawdown(deferred, {
        preserveRoth: scenario === "roth_last",
      }),
    [deferred, scenario]
  );

  function updateProfile(patch: Partial<PlannerProfile>) {
    startTransition(() => {
      setProfile((prev) => ({ ...prev, ...patch }));
    });
  }

  function updateAccount(id: string, patch: Partial<Account>) {
    startTransition(() => {
      setProfile((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === id ? { ...a, ...patch } : a
        ),
      }));
    });
  }

  function applyScenario(id: ScenarioId) {
    setScenario(id);
    startTransition(() => {
      setProfile((prev) =>
        applyScenarioPatch(
          { ...DEFAULT_PROFILE, accounts: prev.accounts.map((a) => ({ ...a })) },
          SCENARIOS[id].patch
        )
      );
    });
  }

  const lastsLabel =
    plan.moneyLastsThroughAge != null &&
    plan.moneyLastsThroughAge >= profile.lifeExpectancy
      ? `Through age ${profile.lifeExpectancy}`
      : plan.moneyLastsThroughAge != null
        ? `Depletes ~age ${plan.moneyLastsThroughAge}`
        : "Insufficient";

  return (
    <div className="atmosphere min-h-screen">
      <header className="border-b border-[var(--line)] bg-white/40 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
          <Link href="/" className="font-display text-2xl text-ink">
            Deccum
          </Link>
          <p className="hidden text-sm text-ink-soft sm:block">
            Withdrawal sequencing planner
          </p>
          <Link
            href="/#pricing"
            className="text-sm font-medium text-forest hover:underline"
          >
            Pricing
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:px-6 lg:grid-cols-[320px_1fr]">
        {/* Controls */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <div>
            <h1 className="font-display text-2xl text-ink">Your savings map</h1>
            <p className="mt-1 text-sm text-ink-soft">
              Adjust ages, spending, and balances. The timeline updates live.
            </p>
          </div>

          <div className="space-y-3">
            <p className="label">Scenario</p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyScenario(id)}
                  className={`rounded-md border px-2.5 py-2 text-left text-xs transition ${
                    scenario === id
                      ? "border-forest bg-forest text-white"
                      : "border-[var(--line)] bg-white/60 text-ink hover:border-forest/40"
                  }`}
                >
                  <span className="font-semibold">{SCENARIOS[id].label}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-ink-soft">{SCENARIOS[scenario].blurb}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              label="Current age"
              value={profile.currentAge}
              min={40}
              max={75}
              onChange={(n) => updateProfile({ currentAge: n })}
            />
            <NumberField
              label="Exit / retire age"
              value={profile.targetRetirementAge}
              min={45}
              max={75}
              onChange={(n) =>
                updateProfile({
                  targetRetirementAge: n,
                  exitAge: n,
                })
              }
            />
            <NumberField
              label="Annual spending"
              value={profile.annualSpending}
              step={1000}
              onChange={(n) => updateProfile({ annualSpending: n })}
            />
            <NumberField
              label="ACA MAGI limit"
              value={profile.acaMagiLimit}
              step={1000}
              onChange={(n) => updateProfile({ acaMagiLimit: n })}
            />
            <NumberField
              label="SS claim age"
              value={profile.socialSecurityAge}
              min={62}
              max={70}
              onChange={(n) => updateProfile({ socialSecurityAge: n })}
            />
            <NumberField
              label="SS annual"
              value={profile.socialSecurityAnnual}
              step={1000}
              onChange={(n) => updateProfile({ socialSecurityAnnual: n })}
            />
            <NumberField
              label="Expected return"
              value={Number((profile.expectedReturn * 100).toFixed(1))}
              step={0.5}
              suffix="%"
              onChange={(n) => updateProfile({ expectedReturn: n / 100 })}
            />
            <NumberField
              label="Inflation"
              value={Number((profile.inflationRate * 100).toFixed(1))}
              step={0.5}
              suffix="%"
              onChange={(n) => updateProfile({ inflationRate: n / 100 })}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={profile.enableRothConversions}
              onChange={(e) =>
                updateProfile({ enableRothConversions: e.target.checked })
              }
              className="accent-[var(--forest)]"
            />
            Fill ACA room with Roth conversions
          </label>

          <div className="space-y-3 border-t border-[var(--line)] pt-4">
            <p className="label">Accounts</p>
            {profile.accounts.map((account) => (
              <div
                key={account.id}
                className="rounded-lg border border-[var(--line)] bg-white/50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">{account.name}</p>
                  {account.type === "traditional_401k" && (
                    <label className="flex items-center gap-1 text-[10px] text-ink-soft">
                      <input
                        type="checkbox"
                        checked={!!account.ruleOf55Eligible}
                        onChange={(e) =>
                          updateAccount(account.id, {
                            ruleOf55Eligible: e.target.checked,
                          })
                        }
                        className="accent-[var(--forest)]"
                      />
                      Rule of 55
                    </label>
                  )}
                </div>
                {account.type === "pension" ? (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <NumberField
                      label="Annual payout"
                      value={account.annualPayout ?? 0}
                      step={500}
                      onChange={(n) =>
                        updateAccount(account.id, { annualPayout: n })
                      }
                    />
                    <NumberField
                      label="Starts at age"
                      value={account.startAge ?? 60}
                      onChange={(n) =>
                        updateAccount(account.id, { startAge: n })
                      }
                    />
                  </div>
                ) : (
                  <div className="mt-2">
                    <NumberField
                      label="Balance"
                      value={account.balance}
                      step={5000}
                      onChange={(n) =>
                        updateAccount(account.id, { balance: n })
                      }
                    />
                    {account.type === "brokerage" && (
                      <div className="mt-2">
                        <NumberField
                          label="Cost basis"
                          value={account.costBasis ?? 0}
                          step={5000}
                          onChange={(n) =>
                            updateAccount(account.id, { costBasis: n })
                          }
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* Results */}
        <section className="space-y-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--line)] bg-white/60 p-5">
              <p className="label">Money lasts</p>
              <p className="font-display text-2xl text-ink">{lastsLabel}</p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-white/60 p-5">
              <p className="label">Penalty exposure</p>
              <p className="font-display text-2xl text-ink">
                {formatCurrency(plan.totalPenalties)}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-white/60 p-5">
              <p className="label">Years over ACA limit</p>
              <p className="font-display text-2xl text-ink">
                {plan.yearsOverAcaLimit}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-white/60 p-5 md:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-xl text-ink">
                  Color-coded timeline
                </h2>
                <p className="text-sm text-ink-soft">{plan.summary}</p>
              </div>
              <p className="text-xs text-ink-soft">
                Return {formatPercent(profile.expectedReturn)} · Inflation{" "}
                {formatPercent(profile.inflationRate)}
              </p>
            </div>
            <div className="mt-5">
              <Timeline years={plan.years} />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-white/60 p-5 md:p-6">
            <h2 className="font-display text-xl text-ink">Projected balances</h2>
            <p className="text-sm text-ink-soft">
              Portfolio path after sequenced withdrawals and market growth.
            </p>
            <div className="mt-4">
              <DrawdownChart years={plan.years} />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-white/60 p-5 md:p-6">
            <h2 className="font-display text-xl text-ink">
              Income by source
            </h2>
            <p className="text-sm text-ink-soft">
              Which bucket funds each year — plus pension and Social Security.
            </p>
            <div className="mt-4">
              <IncomeChart years={plan.years} />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-white/60 p-5 md:p-6">
            <h2 className="font-display text-xl text-ink">
              Threshold & penalty alerts
            </h2>
            <p className="mb-4 text-sm text-ink-soft">
              Red zones where a wrong move triggers penalties or lost subsidies.
            </p>
            <AlertsPanel years={plan.years} />
          </div>

          <p className="pb-8 text-xs leading-relaxed text-ink-soft">
            Deccum is an educational sequencing demo. It simplifies IRS early-distribution
            rules, Roth ordering, ACA subsidy cliffs, and Social Security taxation.
            Not tax, legal, or investment advice. Compare output with a fee-only planner
            before acting.
          </p>
        </section>
      </div>
    </div>
  );
}
