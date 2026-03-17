"use client";

import React, { useMemo } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Label
} from "recharts";
import { formatCompactNumber, isMoney, formatLabel } from "@/lib/utils";
import type { ChartData } from "@/lib/types";

interface Props {
  config: ChartData;
}

function CustomTooltip({ active, payload, label, config }: any) {
  if (!active || !payload?.length) return null;
  const isValMoney = isMoney(config.yKey || "");
  const yLabel = formatLabel(config.yKey || "Value");
  return (
    <div className="glass-card px-3 py-2 text-xs" style={{ backgroundColor: "#121214", borderColor: "#27272a" }}>
      <p className="text-white/60 mb-1">{label ? `Month: ${label}` : ""}</p>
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

export function AreaChartView({ config }: Props) {
  const data = useMemo(() => [...(config.rows || [])], [config.rows]);

  if (!data.length) {
    console.error(`AreaChart rendering failed: rows.length is 0 (xKey: ${config.xKey}, yKey: ${config.yKey})`);
    return (
      <div className="flex flex-col items-center justify-center h-[350px] text-white/30 bg-[black]/20 rounded-xl border border-white/5">
        <p className="text-sm font-medium">No chart data available for this query.</p>
      </div>
    );
  }

  const hasKeys = data.some((row: any) => row[config.xKey] !== undefined && row[config.yKey] !== undefined);
  if (!hasKeys) {
    console.error(`AreaChart rendering failed: xKey '${config.xKey}' or yKey '${config.yKey}' missing in rows.`);
    return (
      <div className="flex flex-col items-center justify-center h-[350px] text-white/30 bg-[black]/20 rounded-xl border border-white/5">
        <p className="text-sm font-medium">No chart data available for this query.</p>
      </div>
    );
  }

  const isYMoney = isMoney(config.yKey);

  return (
    <ResponsiveContainer width="100%" height={350}>
      <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis
          dataKey={config.xKey}
          tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }}
          axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
          tickLine={false}
          angle={-30}
          textAnchor="end"
          height={60}
        >
          <Label value={formatLabel(config.xKey)} offset={-20} position="insideBottom" fill="rgba(255,255,255,0.3)" fontSize={12} />
        </XAxis>
        <YAxis
          tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }}
          axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
          tickLine={false}
          domain={[0, 'auto']}
          tickFormatter={(v) => typeof v === "number" ? formatCompactNumber(v, isYMoney) : v}
        >
          <Label value={formatLabel(config.yKey)} angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} fill="rgba(255,255,255,0.3)" fontSize={12} />
        </YAxis>
        <Tooltip content={<CustomTooltip config={config} />} />
        <Area
          type="monotone"
          dataKey={config.yKey}
          stroke="#8b5cf6"
          strokeWidth={2.5}
          fill="url(#areaGradient)"
          dot={{ fill: "#8b5cf6", r: 3, strokeWidth: 0 }}
          activeDot={{ fill: "#8b5cf6", r: 5, strokeWidth: 2, stroke: "#fff" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
