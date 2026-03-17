"use client";

import React from "react";
import { BarChart3, Upload, FileSpreadsheet } from "lucide-react";
import { useData } from "@/components/providers/DataProvider";

export function Topbar() {
  const { dataset, clearData } = useData();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-surface/80 border-b border-white/[0.06]">
      <div className="max-w-[1800px] mx-auto px-6 h-16 flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-3">
          <div className="kpi-icon-bg w-9 h-9 lg:hidden">
            <BarChart3 className="w-4 h-4 text-brand-400" />
          </div>
          <span className="text-lg font-bold gradient-text lg:hidden">BICHAT</span>

          {dataset && (
            <div className="hidden sm:flex items-center gap-2 ml-4 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08]">
              <FileSpreadsheet className="w-3.5 h-3.5 text-brand-400" />
              <span className="text-xs text-white/50">{dataset.fileName}</span>
              <span className="text-[10px] text-white/25">•</span>
              <span className="text-xs text-white/30">{dataset.rowCount.toLocaleString()} rows</span>
            </div>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          {dataset && (
            <button
              onClick={clearData}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white/[0.05] hover:bg-white/[0.1] text-white/60 hover:text-white/90 border border-white/[0.08] hover:border-white/[0.15] transition-all"
            >
              <Upload className="w-4 h-4" />
              New Upload
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
