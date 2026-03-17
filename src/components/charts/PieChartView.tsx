"use client";

import React, { useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { formatCompactNumber, isMoney, formatLabel } from "@/lib/utils";
import type { ChartData } from "@/lib/types";

interface Props {
  config: ChartData;
}

const COLORS = ["#6366f1", "#06b6d4", "#8b5cf6", "#10b981", "#f59e0b", "#f43f5e", "#3b82f6", "#ec4899"];

function CustomTooltip({ active, payload, config }: any) {
  if (!active || !payload?.length) return null;
  const isValMoney = isMoney(config?.yKey || "");
  const yLabel = formatLabel(config?.yKey || "Value");
  const p = payload[0];
  const valStr = typeof p.value === "number" ? formatCompactNumber(p.value, isValMoney) : p.value;
  return (
    <div className="glass-card px-3 py-2 text-xs" style={{ backgroundColor: "#121214", borderColor: "#27272a" }}>
      <p className="text-white font-medium">
        {yLabel}: {valStr}
      </p>
    </div>
  );
}

function CustomLegend({ payload }: any) {
  return (
    <div className="flex flex-wrap justify-center gap-3 mt-4 max-h-24 overflow-y-auto custom-scrollbar px-2">
      {payload?.map((entry: any, index: number) => (
        <div key={`legend-${index}`} className="flex items-center gap-1.5 text-xs text-white/60">
          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
          <span className="truncate max-w-[120px]">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export function PieChartView({ config }: Props) {
  const data = useMemo(() => [...(config.rows || [])], [config.rows]);

  if (!Array.isArray(data) || data.length === 0) {
    console.error(`PieChart rendering failed: rows.length is 0 (xKey: ${config.xKey}, yKey: ${config.yKey})`);
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-white/30 bg-[black]/20 rounded-xl border border-white/5">
        <p className="text-sm font-medium">No chart data available for this query.</p>
      </div>
    );
  }

  const hasKeys = data.some((row: any) => row[config.xKey] !== undefined && row[config.yKey] !== undefined);
  if (!hasKeys) {
    console.error(`PieChart rendering failed: xKey '${config.xKey}' or yKey '${config.yKey}' missing in rows.`);
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-white/30 bg-[black]/20 rounded-xl border border-white/5">
        <p className="text-sm font-medium">No chart data available for this query.</p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: 400 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={80}
            outerRadius={130}
            paddingAngle={3}
            dataKey={config.yKey}
            nameKey={config.xKey}
            stroke="none"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} fillOpacity={0.85} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip config={config} />} />
          <Legend content={<CustomLegend />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
