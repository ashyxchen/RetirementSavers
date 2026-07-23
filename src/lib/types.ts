export type AccountType =
  | "traditional_401k"
  | "roth_ira"
  | "brokerage"
  | "pension"
  | "hsa";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  /** Cost basis for taxable brokerage (rest is gains). */
  costBasis?: number;
  /** Annual pension payout once started. */
  annualPayout?: number;
  /** Age when pension starts. */
  startAge?: number;
  /** Eligible for Rule of 55 (left employer plan at/after 55). */
  ruleOf55Eligible?: boolean;
}

export interface PlannerProfile {
  currentAge: number;
  exitAge: number;
  targetRetirementAge: number;
  lifeExpectancy: number;
  annualSpending: number;
  inflationRate: number; // e.g. 0.025
  expectedReturn: number; // e.g. 0.05
  filingStatus: "single" | "married";
  /** Planned Social Security claim age */
  socialSecurityAge: number;
  /** Estimated annual SS benefit at claim age (today's dollars) */
  socialSecurityAnnual: number;
  /** ACA MAGI ceiling to keep subsidies (simplified cliff) */
  acaMagiLimit: number;
  /** Effective ordinary income tax rate for modeling */
  ordinaryTaxRate: number;
  /** Long-term capital gains rate */
  ltcgRate: number;
  /** Prefer Roth conversions under ACA limit */
  enableRothConversions: boolean;
  accounts: Account[];
}

export type AlertSeverity = "ok" | "warn" | "danger";

export interface YearAlert {
  severity: AlertSeverity;
  code: string;
  message: string;
}

export interface WithdrawalSlice {
  accountId: string;
  accountName: string;
  accountType: AccountType;
  amount: number;
  taxableOrdinary: number;
  taxableLtcg: number;
  taxFree: number;
  penalty: number;
}

export interface YearProjection {
  year: number;
  age: number;
  spendingNeed: number;
  socialSecurity: number;
  pensionIncome: number;
  withdrawals: WithdrawalSlice[];
  totalWithdrawn: number;
  magi: number;
  estimatedTax: number;
  estimatedPenalty: number;
  endingBalances: Record<string, number>;
  totalPortfolio: number;
  alerts: YearAlert[];
  primarySource: AccountType | "social_security" | "pension" | "shortfall";
  shortfall: number;
}

export interface DrawdownPlan {
  profile: PlannerProfile;
  years: YearProjection[];
  moneyLastsThroughAge: number | null;
  totalPenalties: number;
  yearsOverAcaLimit: number;
  summary: string;
}

export type ScenarioId = "balanced" | "tax_aware" | "roth_last" | "bridge_to_ss";
