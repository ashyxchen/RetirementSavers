import type {
  Account,
  AccountType,
  DrawdownPlan,
  PlannerProfile,
  WithdrawalSlice,
  YearAlert,
  YearProjection,
} from "./types";

const PENALTY_RATE = 0.1;

function cloneAccounts(accounts: Account[]): Account[] {
  return accounts.map((a) => ({ ...a }));
}

function isPenaltyFreeTraditional(
  account: Account,
  age: number,
  exitAge: number
): boolean {
  if (age >= 59.5) return true;
  if (account.ruleOf55Eligible && exitAge >= 55 && age >= exitAge) return true;
  return false;
}

function growBalance(balance: number, rate: number): number {
  return Math.max(0, balance * (1 + rate));
}

function withdrawFromBrokerage(
  account: Account,
  amount: number
): WithdrawalSlice {
  const bal = account.balance;
  const take = Math.min(amount, bal);
  const basisRatio =
    bal > 0 ? Math.min(1, (account.costBasis ?? bal * 0.6) / bal) : 1;
  const basisPortion = take * basisRatio;
  const gainPortion = take - basisPortion;
  account.balance -= take;
  if (account.costBasis != null) {
    account.costBasis = Math.max(0, account.costBasis - basisPortion);
  }
  return {
    accountId: account.id,
    accountName: account.name,
    accountType: "brokerage",
    amount: take,
    taxableOrdinary: 0,
    taxableLtcg: gainPortion,
    taxFree: basisPortion,
    penalty: 0,
    // ltcgRate unused in slice; tax computed later
  };
}

function withdrawFromTraditional(
  account: Account,
  amount: number,
  age: number,
  exitAge: number
): WithdrawalSlice {
  const take = Math.min(amount, account.balance);
  account.balance -= take;
  const penaltyFree = isPenaltyFreeTraditional(account, age, exitAge);
  return {
    accountId: account.id,
    accountName: account.name,
    accountType: account.type,
    amount: take,
    taxableOrdinary: take,
    taxableLtcg: 0,
    taxFree: 0,
    penalty: penaltyFree ? 0 : take * PENALTY_RATE,
  };
}

function withdrawFromRoth(
  account: Account,
  amount: number,
  age: number
): WithdrawalSlice {
  const take = Math.min(amount, account.balance);
  account.balance -= take;
  // Simplified: contributions/earnings treated as tax-free after 59.5;
  // before that, model a portion as early distribution risk on earnings.
  const early = age < 59.5;
  const earningsShare = early ? 0.35 : 0;
  const taxable = take * earningsShare;
  return {
    accountId: account.id,
    accountName: account.name,
    accountType: "roth_ira",
    amount: take,
    taxableOrdinary: taxable,
    taxableLtcg: 0,
    taxFree: take - taxable,
    penalty: early ? taxable * PENALTY_RATE : 0,
  };
}

function withdrawFromHsa(
  account: Account,
  amount: number,
  age: number
): WithdrawalSlice {
  const take = Math.min(amount, account.balance);
  account.balance -= take;
  // Assume qualified medical use pre-65; after 65 like traditional for non-medical.
  const nonQualified = age < 65 ? 0 : take;
  return {
    accountId: account.id,
    accountName: account.name,
    accountType: "hsa",
    amount: take,
    taxableOrdinary: nonQualified,
    taxableLtcg: 0,
    taxFree: take - nonQualified,
    penalty: 0,
  };
}

type PriorityFn = (accounts: Account[], age: number, exitAge: number) => Account[];

/** Default sequencing: brokerage → HSA → Rule-of-55 / penalty-free traditional → Roth → remaining traditional. */
function defaultPriority(
  accounts: Account[],
  age: number,
  exitAge: number
): Account[] {
  const live = accounts.filter((a) => a.type !== "pension" && a.balance > 1);
  const brokerage = live.filter((a) => a.type === "brokerage");
  const hsa = live.filter((a) => a.type === "hsa");
  const traditional = live.filter((a) => a.type === "traditional_401k");
  const tradPenaltyFree = traditional.filter((a) =>
    isPenaltyFreeTraditional(a, age, exitAge)
  );
  const tradPenalized = traditional.filter(
    (a) => !isPenaltyFreeTraditional(a, age, exitAge)
  );
  const roth = live.filter((a) => a.type === "roth_ira");
  return [...brokerage, ...hsa, ...tradPenaltyFree, ...roth, ...tradPenalized];
}

function rothLastPriority(
  accounts: Account[],
  age: number,
  exitAge: number
): Account[] {
  const ordered = defaultPriority(accounts, age, exitAge);
  const roth = ordered.filter((a) => a.type === "roth_ira");
  const rest = ordered.filter((a) => a.type !== "roth_ira");
  return [...rest, ...roth];
}

function takeWithdrawal(
  account: Account,
  need: number,
  profile: PlannerProfile,
  age: number
): WithdrawalSlice {
  switch (account.type) {
    case "brokerage":
      return withdrawFromBrokerage(account, need);
    case "traditional_401k":
      return withdrawFromTraditional(
        account,
        need,
        age,
        profile.exitAge
      );
    case "roth_ira":
      return withdrawFromRoth(account, need, age);
    case "hsa":
      return withdrawFromHsa(account, need, age);
    default:
      return {
        accountId: account.id,
        accountName: account.name,
        accountType: account.type,
        amount: 0,
        taxableOrdinary: 0,
        taxableLtcg: 0,
        taxFree: 0,
        penalty: 0,
      };
  }
}

function pensionForAge(accounts: Account[], age: number): number {
  return accounts
    .filter((a) => a.type === "pension")
    .reduce((sum, a) => {
      if (a.startAge != null && age >= a.startAge) {
        return sum + (a.annualPayout ?? 0);
      }
      return sum;
    }, 0);
}

function buildAlerts(
  age: number,
  magi: number,
  profile: PlannerProfile,
  withdrawals: WithdrawalSlice[],
  shortfall: number
): YearAlert[] {
  const alerts: YearAlert[] = [];
  const penalties = withdrawals.reduce((s, w) => s + w.penalty, 0);

  if (penalties > 0) {
    alerts.push({
      severity: "danger",
      code: "EARLY_PENALTY",
      message: `~$${Math.round(penalties).toLocaleString()} early-withdrawal penalty risk this year.`,
    });
  }

  if (age < 65 && magi > profile.acaMagiLimit) {
    alerts.push({
      severity: "danger",
      code: "ACA_CLIFF",
      message: `MAGI ~$${Math.round(magi).toLocaleString()} exceeds the $${profile.acaMagiLimit.toLocaleString()} subsidy threshold.`,
    });
  } else if (age < 65 && magi > profile.acaMagiLimit * 0.9) {
    alerts.push({
      severity: "warn",
      code: "ACA_NEAR",
      message: `MAGI near ACA limit — little room left for Roth conversions.`,
    });
  }

  const usedPenalizedTrad = withdrawals.some(
    (w) =>
      w.accountType === "traditional_401k" &&
      w.penalty > 0
  );
  if (usedPenalizedTrad) {
    alerts.push({
      severity: "danger",
      code: "WRONG_BUCKET",
      message: `Drawing traditional 401(k) before penalty-free access.`,
    });
  }

  const rule55 = profile.accounts.some((a) => a.ruleOf55Eligible);
  if (rule55 && age >= profile.exitAge && age < 59.5) {
    const usedRule55 = withdrawals.some(
      (w) => w.accountType === "traditional_401k" && w.penalty === 0 && w.amount > 0
    );
    if (usedRule55) {
      alerts.push({
        severity: "ok",
        code: "RULE_OF_55",
        message: `Rule of 55 bridge active — penalty-free 401(k) access.`,
      });
    }
  }

  if (shortfall > 1) {
    alerts.push({
      severity: "danger",
      code: "SHORTFALL",
      message: `Spending shortfall of ~$${Math.round(shortfall).toLocaleString()}.`,
    });
  }

  if (age === profile.socialSecurityAge) {
    alerts.push({
      severity: "ok",
      code: "SS_START",
      message: `Social Security begins — withdrawal pressure eases.`,
    });
  }

  return alerts;
}

function primarySource(
  withdrawals: WithdrawalSlice[],
  socialSecurity: number,
  pension: number,
  shortfall: number
): YearProjection["primarySource"] {
  if (shortfall > 1) return "shortfall";
  const byType = new Map<AccountType, number>();
  for (const w of withdrawals) {
    byType.set(w.accountType, (byType.get(w.accountType) ?? 0) + w.amount);
  }
  let best: AccountType | null = null;
  let bestAmt = 0;
  for (const [t, amt] of byType) {
    if (amt > bestAmt) {
      best = t;
      bestAmt = amt;
    }
  }
  if (socialSecurity > bestAmt && socialSecurity >= pension) return "social_security";
  if (pension > bestAmt) return "pension";
  return best ?? "shortfall";
}

export function runDrawdown(
  profile: PlannerProfile,
  options?: { preserveRoth?: boolean }
): DrawdownPlan {
  const accounts = cloneAccounts(profile.accounts);
  const priority: PriorityFn = options?.preserveRoth
    ? rothLastPriority
    : defaultPriority;

  const years: YearProjection[] = [];
  let moneyLastsThroughAge: number | null = profile.lifeExpectancy;
  let totalPenalties = 0;
  let yearsOverAcaLimit = 0;

  // Grow accounts from current age to retirement if not yet retired
  for (let age = profile.currentAge; age < profile.targetRetirementAge; age++) {
    for (const a of accounts) {
      if (a.type === "pension") continue;
      a.balance = growBalance(a.balance, profile.expectedReturn);
      if (a.costBasis != null) {
        // Basis doesn't grow with market; gains do via balance
      }
    }
  }

  for (let age = profile.targetRetirementAge; age <= profile.lifeExpectancy; age++) {
    const yearsIntoRetirement = age - profile.targetRetirementAge;
    const spendingNeed =
      profile.annualSpending *
      Math.pow(1 + profile.inflationRate, yearsIntoRetirement);

    const socialSecurity =
      age >= profile.socialSecurityAge
        ? profile.socialSecurityAnnual *
          Math.pow(1 + profile.inflationRate, yearsIntoRetirement)
        : 0;

    const pensionIncome =
      pensionForAge(accounts, age) *
      Math.pow(1 + profile.inflationRate, Math.max(0, age - (accounts.find((a) => a.type === "pension")?.startAge ?? age)));

    let remaining = Math.max(0, spendingNeed - socialSecurity - pensionIncome);
    const withdrawals: WithdrawalSlice[] = [];
    const acaGuard = age < 65;
    const magiBase = socialSecurity * 0.5 + pensionIncome;

    // ACA-aware: leave MAGI headroom; fill spending from preferred buckets first
    const ordered = priority(accounts, age, profile.exitAge);

    for (const account of ordered) {
      if (remaining <= 1) break;
      if (account.balance <= 1) continue;

      let allow = remaining;
      if (acaGuard && account.type === "traditional_401k") {
        const ordinarySoFar =
          magiBase + withdrawals.reduce((s, w) => s + w.taxableOrdinary, 0);
        const room = Math.max(0, profile.acaMagiLimit - ordinarySoFar);
        // Cap traditional draws to MAGI room; Roth / remaining buckets cover the rest
        allow = Math.min(allow, room);
        if (allow < 1) continue;
      }

      const slice = takeWithdrawal(account, allow, profile, age);
      if (slice.amount > 0) {
        withdrawals.push(slice);
        remaining -= slice.amount;
      }
    }

    // Second pass: if still short after ACA cap, use Roth / non-ordinary sources,
    // then only as last resort uncapped traditional (will flag ACA cliff).
    if (remaining > 1) {
      const fallback = [
        ...accounts.filter((a) => a.type === "roth_ira" && a.balance > 1),
        ...accounts.filter((a) => a.type === "brokerage" && a.balance > 1),
        ...accounts.filter((a) => a.type === "hsa" && a.balance > 1),
        ...accounts.filter(
          (a) => a.type === "traditional_401k" && a.balance > 1
        ),
      ];
      for (const account of fallback) {
        if (remaining <= 1) break;
        if (account.balance <= 1) continue;
        const slice = takeWithdrawal(account, remaining, profile, age);
        if (slice.amount > 0) {
          withdrawals.push(slice);
          remaining -= slice.amount;
        }
      }
    }

    // Optional Roth conversion with leftover ACA room (modeled as transfer, not spending)
    if (profile.enableRothConversions && age < 65 && age >= profile.exitAge) {
      const ordinarySoFar =
        pensionIncome +
        socialSecurity * 0.5 +
        withdrawals.reduce((s, w) => s + w.taxableOrdinary, 0);
      const room = profile.acaMagiLimit - ordinarySoFar;
      if (room > 5000) {
        const trad = accounts.find(
          (a) => a.type === "traditional_401k" && a.balance > 5000
        );
        const roth = accounts.find((a) => a.type === "roth_ira");
        if (trad && roth) {
          const convert = Math.min(room * 0.5, trad.balance * 0.08, 15000);
          if (convert > 1000) {
            trad.balance -= convert;
            roth.balance += convert;
            // Conversion adds to MAGI
            withdrawals.push({
              accountId: trad.id,
              accountName: `${trad.name} → Roth conversion`,
              accountType: "traditional_401k",
              amount: 0, // not spending
              taxableOrdinary: convert,
              taxableLtcg: 0,
              taxFree: 0,
              penalty: 0,
            });
          }
        }
      }
    }

    const shortfall = Math.max(0, remaining);
    const magi =
      pensionIncome +
      socialSecurity * 0.5 +
      withdrawals.reduce((s, w) => s + w.taxableOrdinary + w.taxableLtcg, 0);

    const estimatedTax =
      withdrawals.reduce((s, w) => s + w.taxableOrdinary, 0) *
        profile.ordinaryTaxRate +
      withdrawals.reduce((s, w) => s + w.taxableLtcg, 0) * profile.ltcgRate;

    const estimatedPenalty = withdrawals.reduce((s, w) => s + w.penalty, 0);
    totalPenalties += estimatedPenalty;

    if (age < 65 && magi > profile.acaMagiLimit) yearsOverAcaLimit += 1;

    const alerts = buildAlerts(age, magi, profile, withdrawals, shortfall);

    // Grow remaining balances
    for (const a of accounts) {
      if (a.type === "pension") continue;
      a.balance = growBalance(a.balance, profile.expectedReturn);
    }

    const endingBalances: Record<string, number> = {};
    let totalPortfolio = 0;
    for (const a of accounts) {
      if (a.type === "pension") {
        endingBalances[a.id] = a.annualPayout ?? 0;
        continue;
      }
      endingBalances[a.id] = a.balance;
      totalPortfolio += a.balance;
    }

    if (shortfall > 1 && moneyLastsThroughAge === profile.lifeExpectancy) {
      moneyLastsThroughAge = age - 1;
    }

    const spendingWithdrawals = withdrawals.filter((w) => w.amount > 0);

    years.push({
      year: new Date().getFullYear() + (age - profile.currentAge),
      age,
      spendingNeed,
      socialSecurity,
      pensionIncome,
      withdrawals: spendingWithdrawals.length
        ? spendingWithdrawals
        : withdrawals.filter((w) => w.taxableOrdinary > 0),
      totalWithdrawn: spendingWithdrawals.reduce((s, w) => s + w.amount, 0),
      magi,
      estimatedTax,
      estimatedPenalty,
      endingBalances,
      totalPortfolio,
      alerts,
      primarySource: primarySource(
        spendingWithdrawals,
        socialSecurity,
        pensionIncome,
        shortfall
      ),
      shortfall,
    });
  }

  if (years.every((y) => y.shortfall <= 1)) {
    moneyLastsThroughAge = profile.lifeExpectancy;
  } else if (years.some((y) => y.shortfall > 1)) {
    const firstFail = years.find((y) => y.shortfall > 1);
    moneyLastsThroughAge = firstFail ? firstFail.age - 1 : null;
  }

  const lasts = moneyLastsThroughAge;
  const summary =
    lasts != null && lasts >= profile.lifeExpectancy
      ? `Plan funds spending through age ${profile.lifeExpectancy}.`
      : lasts != null
        ? `Portfolio depletes around age ${lasts}.`
        : `Plan cannot sustain target spending.`;

  return {
    profile,
    years,
    moneyLastsThroughAge: lasts,
    totalPenalties,
    yearsOverAcaLimit,
    summary,
  };
}

export function applyScenarioPatch(
  base: PlannerProfile,
  patch: Partial<PlannerProfile>
): PlannerProfile {
  return {
    ...base,
    ...patch,
    accounts: patch.accounts
      ? patch.accounts.map((a) => ({ ...a }))
      : base.accounts.map((a) => ({ ...a })),
  };
}
