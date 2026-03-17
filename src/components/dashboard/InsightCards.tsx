"use client";

import React from "react";
import { motion } from "framer-motion";
import { Lightbulb, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useData } from "@/components/providers/DataProvider";

const INSIGHT_STYLES = [
  { icon: Lightbulb, color: "text-accent-amber", bg: "bg-accent-amber/10", border: "border-accent-amber/20" },
  { icon: TrendingUp, color: "text-accent-emerald", bg: "bg-accent-emerald/10", border: "border-accent-emerald/20" },
  { icon: AlertTriangle, color: "text-accent-rose", bg: "bg-accent-rose/10", border: "border-accent-rose/20" },
  { icon: CheckCircle2, color: "text-accent-cyan", bg: "bg-accent-cyan/10", border: "border-accent-cyan/20" },
];

export function InsightCards() {
  const { kpis, isLoadingInsights } = useData();

  if (isLoadingInsights || !kpis) return null;

  const insights = [
    {
      title: "Total Revenue",
      description: `Current value: ${kpis.totalRevenue}`,
      style: INSIGHT_STYLES[0],
    },
    {
      title: "Top Campaign",
      description: kpis.topCampaign?.value 
        ? `Revenue: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(kpis.topCampaign.value)}`
        : `Current value: ${typeof kpis.topCampaign === "object" ? kpis.topCampaign?.campaign : kpis.topCampaign}`,
      style: INSIGHT_STYLES[1],
    },
    {
      title: "Best Channel",
      description: `Current value: ${kpis.bestChannel}. Trend: ${kpis.bestChannelRev}`,
      style: INSIGHT_STYLES[2],
    },
    {
      title: "Average ROI",
      description: `Current value: ${kpis.avgRoi}`,
      style: INSIGHT_STYLES[3],
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {insights.map((insight, index) => {
        const Icon = insight.style.icon;
        return (
          <motion.div
            key={insight.title + index}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + index * 0.1, duration: 0.4 }}
            className={`glass-card-hover p-4 border ${insight.style.border}`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${insight.style.bg} flex-shrink-0`}>
                <Icon className={`w-4 h-4 ${insight.style.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-white/80">{insight.title}</p>
                <p className="text-xs text-white/40 mt-1 leading-relaxed">{insight.description}</p>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
