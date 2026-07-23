# Deccum

Retirement withdrawal sequencing for people with scattered savings.

Deccum maps a year-by-year drawdown across 401(k), Roth, brokerage, and pension accounts. It factors in Rule of 55 access, ACA MAGI / subsidy thresholds, Roth conversion room, and Social Security timing — then shows a color-coded timeline of which account to draw from each year.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Recharts

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The interactive planner lives at `/planner`.

## Scripts

- `npm run dev` — local development
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint

## Product notes

This MVP includes:

1. Landing page with positioning and pricing ($39 Basic / $79 Pro)
2. Rules engine for sequenced withdrawals
3. Color-coded timeline, balance chart, income-by-source chart
4. Penalty and ACA cliff alerts
5. Scenario presets (balanced, ACA-aware, preserve Roth, bridge to SS)

Educational modeling only — not tax, legal, or investment advice.
