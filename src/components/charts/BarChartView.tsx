"use client";

import React, { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Label
} from "recharts";
import { formatCompactNumber, isMoney, formatLabel } from "@/lib/utils";
import type { ChartData } from "@/lib/types";

interface Props {
  config: ChartData;
}

const COLORS = ["#6366f1", "#06b6d4", "#8b5cf6", "#10b981", "#f59e0b", "#f43f5e", "#3b82f6", "#ec4899"];

function CustomTooltip({ active, payload, label, config }: any) {
  if (!active || !payload?.length) return null;
  const isValMoney = isMoney(config.yKey || "");
  const yLabel = formatLabel(config.yKey || "Value");
  return (
    <div className="glass-card px-3 py-2 text-xs" style={{ backgroundColor: "#121214", borderColor: "#27272a" }}>
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((p: any, i: number) => {
        const valStr = typeof p.value === "number" ? formatCompactNumber(p.value, isValMoney) : p.value;
        return (
          <p key={i} className="text-white font-medium">
            {yLabel}: {valStr}
          </p>
        );
      })}
    </div>
  );
}

export function BarChartView({ config }: Props) {
  const data = useMemo(() => [...(config.rows || [])], [config.rows]);
  const xKey = config.xKey;
  const yKey = config.yKey;

  if (!data.length) {
    console.error(`BarChart rendering failed: rows.length is 0 (xKey: ${xKey}, yKey: ${yKey})`);
    return (
      <div className="flex flex-col items-center justify-center h-[350px] text-white/30 bg-[black]/20 rounded-xl border border-white/5">
        <p className="text-sm font-medium">No chart data available for this query.</p>
      </div>
    );
  }

  const hasKeys = data.some((row: any) => row[xKey] !== undefined && row[yKey] !== undefined);
  if (!hasKeys) {
    console.error(`BarChart rendering failed: xKey '${xKey}' or yKey '${yKey}' missing in rows.`);
    return (
      <div className="flex flex-col items-center justify-center h-[350px] text-white/30 bg-[black]/20 rounded-xl border border-white/5">
        <p className="text-sm font-medium">No chart data available for this query.</p>
      </div>
    );
  }

  const isYMoney = isMoney(yKey);
  const chartWidth = Math.max(700, data.length * 90);
  const labelAngle = data.length > 8 ? -35 : 0;

  return (
    <div className="w-full overflow-x-auto overflow-y-hidden pb-4 custom-scrollbar">
      <div style={{ width: chartWidth, height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey={xKey}
              tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }}
              axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
              tickLine={false}
              angle={labelAngle}
              textAnchor={labelAngle !== 0 ? "end" : "middle"}
              height={60}
              interval={0}
            >
              <Label value={formatLabel(xKey)} offset={-20} position="insideBottom" fill="rgba(255,255,255,0.3)" fontSize={12} />
            </XAxis>
            <YAxis
              tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }}
              axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
              tickLine={false}
              tickFormatter={(v) => typeof v === "number" ? formatCompactNumber(v, isYMoney) : v}
            >
              <Label value={formatLabel(yKey)} angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} fill="rgba(255,255,255,0.3)" fontSize={12} />
            </YAxis>
            <Tooltip content={<CustomTooltip config={config} />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
            <Bar dataKey={yKey} radius={[6, 6, 0, 0]} maxBarSize={50}>
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
