"use client";
import { Area, AreaChart, CartesianGrid, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtMonth } from "@/lib/format";
import { formatEUR, formatEURCompact } from "@/lib/utils";

export function BudgetChart({ data }: { data: { month: string; actual: number; earned: number; budget: number }[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="bc-actual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF9F43" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#FF9F43" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="bc-earned" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2F7BF6" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#2F7BF6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(27,42,65,0.07)" vertical={false} />
          <XAxis dataKey="month" tickFormatter={fmtMonth} tick={{ fill: "#5B6B82", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={(v: number) => formatEURCompact(v)} tick={{ fill: "#5B6B82", fontSize: 12 }} axisLine={false} tickLine={false} width={64} />
          <Tooltip
            contentStyle={{ borderRadius: 14, border: "1px solid rgba(255,255,255,.8)", background: "rgba(255,255,255,.92)", boxShadow: "0 8px 32px rgba(31,56,88,.12)" }}
            labelFormatter={(l) => fmtMonth(String(l))}
            formatter={(v, name) => [formatEUR(Number(v)), name]}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#5B6B82" }} />
          <Area type="monotone" dataKey="earned" name="Valeur acquise (budget × avancement)" stroke="#2F7BF6" strokeWidth={2} fill="url(#bc-earned)" />
          <Area type="monotone" dataKey="actual" name="Coûts réels cumulés" stroke="#FF9F43" strokeWidth={2.5} fill="url(#bc-actual)" />
          <Line type="monotone" dataKey="budget" name="Budget total" stroke="#94A3B8" strokeDasharray="5 5" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
