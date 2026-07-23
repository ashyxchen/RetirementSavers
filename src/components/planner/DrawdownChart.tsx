"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { YearProjection } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

export function DrawdownChart({ years }: { years: YearProjection[] }) {
  const data = years.map((y) => ({
    age: y.age,
    portfolio: Math.round(y.totalPortfolio),
    danger: y.alerts.some((a) => a.severity === "danger") ? y.totalPortfolio : null,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="portFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1F6B5A" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#1F6B5A" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(13,31,26,0.08)" vertical={false} />
          <XAxis
            dataKey="age"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#243832", fontSize: 12 }}
            tickFormatter={(v) => `${v}`}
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
            formatter={(value) => [
              formatCurrency(Number(value ?? 0)),
              "Portfolio",
            ]}
            labelFormatter={(label) => `Age ${label}`}
          />
          <Area
            type="monotone"
            dataKey="portfolio"
            stroke="#1F6B5A"
            strokeWidth={2.5}
            fill="url(#portFill)"
            animationDuration={900}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
