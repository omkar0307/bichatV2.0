"use client";

import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, BarChart3, DollarSign, Users, Target, Activity, Zap, Eye, MousePointerClick } from "lucide-react";
import { useData } from "@/components/providers/DataProvider";
import { formatNumber } from "@/lib/utils";

const ICONS: Record<string, React.ElementType> = {
  revenue: DollarSign,
  money: DollarSign,
  dollar: DollarSign,
  users: Users,
  people: Users,
  audience: Users,
  target: Target,
  conversion: Target,
  activity: Activity,
  performance: Activity,
  zap: Zap,
  energy: Zap,
  views: Eye,
  impressions: Eye,
  clicks: MousePointerClick,
  default: BarChart3,
};

function getIcon(hint?: string) {
  if (!hint) return BarChart3;
  const lower = hint.toLowerCase();
  for (const [key, Icon] of Object.entries(ICONS)) {
    if (lower.includes(key)) return Icon;
  }
  return BarChart3;
}

const ACCENT_COLORS = [
  { bg: "from-brand-500/20 to-accent-cyan/10", text: "text-brand-400", icon: "text-brand-400" },
  { bg: "from-accent-cyan/20 to-accent-blue/10", text: "text-accent-cyan", icon: "text-accent-cyan" },
  { bg: "from-accent-violet/20 to-brand-500/10", text: "text-accent-violet", icon: "text-accent-violet" },
  { bg: "from-accent-emerald/20 to-accent-cyan/10", text: "text-accent-emerald", icon: "text-accent-emerald" },
];

export function KPICards() {
  const { kpis, isLoadingInsights } = useData();

  if (isLoadingInsights) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="glass-card p-5 animate-pulse">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-white/10" />
              <div className="h-4 w-24 bg-white/10 rounded" />
            </div>
            <div className="h-8 w-32 bg-white/10 rounded mt-2" />
          </div>
        ))}
      </div>
    );
  }

  if (!kpis) return null;

  const parsedKpis = [
    { label: "Total Revenue", value: kpis.totalRevenue, icon: "dollar-sign", trendDirection: "up" },
    { label: "Top Campaign", value: typeof kpis.topCampaign === "object" ? kpis.topCampaign?.campaign : kpis.topCampaign, trend: kpis.topClicks, icon: "trending-up", trendDirection: "up" },
    { label: "Best Channel", value: kpis.bestChannel, trend: kpis.bestChannelRev, icon: "activity", trendDirection: "up" },
    { label: "Average ROI", value: kpis.avgRoi, icon: "percent", trendDirection: "neutral" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {parsedKpis.map((kpi, index) => {
        const Icon = getIcon(kpi.icon || kpi.label);
        const colors = ACCENT_COLORS[index % ACCENT_COLORS.length];
        const TrendIcon = kpi.trendDirection === "up" ? TrendingUp : kpi.trendDirection === "down" ? TrendingDown : Minus;

        return (
          <motion.div
            key={kpi.label + index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card-hover p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`kpi-icon-bg bg-gradient-to-br ${colors.bg}`}>
                <Icon className={`w-5 h-5 ${colors.icon}`} />
              </div>
              {kpi.trend && kpi.trend !== "—" && (
                <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                  kpi.trendDirection === "up"
                    ? "bg-accent-emerald/10 text-accent-emerald"
                    : kpi.trendDirection === "down"
                    ? "bg-accent-rose/10 text-accent-rose"
                    : "bg-white/10 text-white/50"
                }`}>
                  <TrendIcon className="w-3 h-3" />
                  {kpi.trend}
                </div>
              )}
            </div>
            <p className="text-sm text-white/40 mb-1">{kpi.label}</p>
            <p className={`text-2xl font-bold ${colors.text}`}>
              {kpi.value}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
