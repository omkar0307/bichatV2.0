"use client";

import React from "react";
import { motion } from "framer-motion";
import { Database, FileSpreadsheet, Hash, RefreshCw, BarChart3 } from "lucide-react";
import { useData } from "@/components/providers/DataProvider";

export function Sidebar() {
  const { dataset, clearData } = useData();

  if (!dataset) return null;

  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="w-64 flex-shrink-0 hidden lg:block"
    >
      <div className="glass-card p-5 sticky top-24 space-y-6">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="kpi-icon-bg w-10 h-10">
            <BarChart3 className="w-5 h-5 text-brand-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold gradient-text">BICHAT</h2>
            <p className="text-[10px] text-white/30 uppercase tracking-widest">v2.0</p>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* Dataset Info */}
        <div className="space-y-3">
          <p className="text-xs text-white/30 uppercase tracking-wider font-medium">Active Dataset</p>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <FileSpreadsheet className="w-4 h-4 text-white/30" />
              <span className="text-white/70 truncate">{dataset.fileName}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Hash className="w-4 h-4 text-white/30" />
              <span className="text-white/70">{dataset.rowCount.toLocaleString('en-US')} rows</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Database className="w-4 h-4 text-white/30" />
              <span className="text-white/70">{dataset.columns.length} columns</span>
            </div>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* Columns */}
        <div className="space-y-2">
          <p className="text-xs text-white/30 uppercase tracking-wider font-medium">Schema</p>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {dataset.columns.map((col) => (
              <div
                key={col.name}
                className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-white/[0.03] transition-colors"
              >
                <span className="text-xs text-white/60 truncate">{col.name}</span>
                <span className="text-[10px] text-white/25 bg-white/[0.05] px-1.5 py-0.5 rounded font-mono">
                  {col.type}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* Actions */}
        <button
          onClick={clearData}
          className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 hover:bg-white/[0.05] transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          New Dataset
        </button>
      </div>
    </motion.aside>
  );
}
