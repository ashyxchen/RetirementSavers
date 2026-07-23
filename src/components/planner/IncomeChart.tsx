"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { YearProjection } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { ACCOUNT_COLORS } from "@/lib/defaults";

export function IncomeChart({ years }: { years: YearProjection[] }) {
  const data = years.map((y) => {
    const row: Record<string, number> = {
      age: y.age,
      social_security: Math.round(y.socialSecurity),
      pension: Math.round(y.pensionIncome),
      traditional_401k: 0,
      roth_ira: 0,
      brokerage: 0,
      hsa: 0,
      shortfall: Math.round(y.shortfall),
    };
    for (const w of y.withdrawals) {
      if (w.amount > 0) {
        row[w.accountType] = (row[w.accountType] ?? 0) + Math.round(w.amount);
      }
    }
    return row;
  });

  const keys = [
    "brokerage",
    "traditional_401k",
    "roth_ira",
    "hsa",
    "pension",
    "social_security",
    "shortfall",
  ] as const;

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(13,31,26,0.08)" vertical={false} />
          <XAxis
            dataKey="age"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#243832", fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={56}
            tick={{ fill: "#243832", fontSize: 12 }}
            tickFormatter={(v) => formatCurrency(Number(v), true)}
          />
          <Tooltip
            contentStyle={{
              background: "#f3f7f4",
              border: "1px solid rgba(13,31,26,0.12)",
              borderRadius: 8,
            }}
            formatter={(value, name) => [
              formatCurrency(Number(value ?? 0)),
              String(name).replace(/_/g, " "),
            ]}
            labelFormatter={(label) => `Age ${label}`}
          />
          <Legend
            formatter={(value) => String(value).replace(/_/g, " ")}
            wrapperStyle={{ fontSize: 12 }}
          />
          {keys.map((key) => (
            <Bar
              key={key}
              dataKey={key}
              stackId="income"
              fill={ACCOUNT_COLORS[key]}
              animationDuration={800}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
