import type { PlannerProfile, ScenarioId } from "./types";

export const ACCOUNT_COLORS: Record<string, string> = {
  traditional_401k: "#1F6B5A",
  roth_ira: "#C46B3A",
  brokerage: "#3D7EA6",
  pension: "#7BA88A",
  hsa: "#5C8A6B",
  social_security: "#2C4A3E",
  shortfall: "#B33A3A",
};

export const ACCOUNT_LABELS: Record<string, string> = {
  traditional_401k: "Traditional 401(k)",
  roth_ira: "Roth IRA",
  brokerage: "Brokerage",
  pension: "Pension",
  hsa: "HSA",
  social_security: "Social Security",
  shortfall: "Shortfall",
};

export const DEFAULT_PROFILE: PlannerProfile = {
  currentAge: 52,
  exitAge: 55,
  targetRetirementAge: 55,
  lifeExpectancy: 92,
  annualSpending: 65000,
  inflationRate: 0.025,
  expectedReturn: 0.055,
  filingStatus: "single",
  socialSecurityAge: 67,
  socialSecurityAnnual: 30000,
  acaMagiLimit: 60000,
  ordinaryTaxRate: 0.22,
  ltcgRate: 0.15,
  enableRothConversions: true,
  accounts: [
    {
      id: "401k-1",
      name: "Employer 401(k)",
      type: "traditional_401k",
      balance: 620000,
      ruleOf55Eligible: true,
    },
    {
      id: "roth-1",
      name: "Roth IRA",
      type: "roth_ira",
      balance: 125000,
    },
    {
      id: "broker-1",
      name: "Taxable brokerage",
      type: "brokerage",
      balance: 210000,
      costBasis: 130000,
    },
    {
      id: "pension-1",
      name: "Old pension",
      type: "pension",
      balance: 0,
      annualPayout: 14000,
      startAge: 60,
    },
  ],
};

export const SCENARIOS: Record<
  ScenarioId,
  { label: string; blurb: string; patch: Partial<PlannerProfile> }
> = {
  balanced: {
    label: "Balanced bridge",
    blurb: "Brokerage first, Rule of 55 401(k) to fill gaps, Roth last.",
    patch: { enableRothConversions: true },
  },
  tax_aware: {
    label: "ACA-aware",
    blurb: "Keep MAGI under the subsidy ceiling; convert leftover room to Roth.",
    patch: { enableRothConversions: true, acaMagiLimit: 55000 },
  },
  roth_last: {
    label: "Preserve Roth",
    blurb: "Stretch tax-free growth; lean on taxable + traditional first.",
    patch: { enableRothConversions: false },
  },
  bridge_to_ss: {
    label: "Bridge to SS",
    blurb: "Higher early spending bridge until Social Security at 67.",
    patch: {
      annualSpending: 78000,
      socialSecurityAge: 67,
      enableRothConversions: true,
    },
  },
};
