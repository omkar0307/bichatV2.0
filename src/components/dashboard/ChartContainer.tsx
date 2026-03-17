"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, PieChart as PieChartIcon, Activity } from "lucide-react";
import { useData } from "@/components/providers/DataProvider";
import { BarChartView } from "@/components/charts/BarChartView";
import { LineChartView } from "@/components/charts/LineChartView";
import { PieChartView } from "@/components/charts/PieChartView";
import { AreaChartView } from "@/components/charts/AreaChartView";
import type { ChartData } from "@/lib/types";

const TABS = [
  { key: "bar", label: "Bar", icon: BarChart3 },
  { key: "line", label: "Line", icon: TrendingUp },
  { key: "pie", label: "Pie", icon: PieChartIcon },
  { key: "area", label: "Area", icon: Activity },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function ChartContainer() {
  const { data, xKey, yKey, kpis, isLoadingInsights, activeView } = useData();
  const [activeTab, setActiveTab] = useState<TabKey>("bar");

  // Automatically switch tab when AI dictates a chart type in the context activeView
  useEffect(() => {
    if (activeView && ["bar", "line", "pie", "area"].includes(activeView)) {
      setActiveTab(activeView as TabKey);
    }
  }, [activeView]);

  const activeConfig = useMemo(() => {
    // PRIORITY 1: xKey && yKey set by AI query -> use data from context
    if (xKey && yKey && data && data.length > 0) {
      return {
        title: "Query Result",
        rows: data,
        xKey,
        yKey
      };
    }

    // PRIORITY 2: kpis.charts from context -> use cached KPI charts
    if (kpis?.charts) {
      switch (activeTab) {
        case "bar": return kpis.charts.bar;
        case "line": return kpis.charts.line;
        case "pie": return kpis.charts.pie;
        case "area": return kpis.charts.line || kpis.charts.bar; // fallback since area uses same structure
      }
    }

    // PRIORITY 3: No data -> show empty state (handled by returning null here)
    return null;
  }, [data, xKey, yKey, kpis, activeTab]);

  if (isLoadingInsights) {
    return (
      <div className="glass-card p-6">
        <div className="flex gap-2 mb-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-9 w-20 rounded-lg bg-white/10 animate-pulse" />
          ))}
        </div>
        <div className="h-[350px] bg-white/5 rounded-xl animate-pulse" />
      </div>
    );
  }

  // No early return on !charts to allow Priority 1 to render
  if (!activeConfig && !isLoadingInsights && !data.length && (!kpis?.charts?.bar && !kpis?.charts?.line && !kpis?.charts?.pie)) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="glass-card p-6"
      style={{ backgroundColor: "#121214", borderColor: "#27272a" }}
    >
      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-white/[0.03] rounded-xl p-1 w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${isActive
                  ? "bg-brand-600 text-white shadow-lg shadow-brand-600/25"
                  : "text-white/40 hover:text-white/60 hover:bg-white/[0.05]"
                }
              `}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Chart Title */}
      {activeConfig?.title && (
        <h3 className="text-sm text-white/50 mb-4">{activeConfig.title}</h3>
      )}

      {/* Active Chart */}
      <div className="min-h-[350px]">
        {activeConfig ? (
          <>
            {activeTab === "bar" && <BarChartView config={activeConfig} />}
            {activeTab === "line" && <LineChartView config={activeConfig} />}
            {activeTab === "pie" && <PieChartView config={activeConfig} />}
            {activeTab === "area" && <AreaChartView config={activeConfig} />}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-[350px] text-white/30 bg-black/20 rounded-xl border border-white/5">
            <Activity className="w-8 h-8 mb-3 opacity-40" />
            <p className="text-sm font-medium">No chart data available for this query.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
