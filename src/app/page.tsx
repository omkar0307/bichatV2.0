"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useData } from "@/components/providers/DataProvider";
import { UploadZone } from "@/components/upload/UploadZone";
import { Topbar } from "@/components/layout/Topbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { KPICards } from "@/components/dashboard/KPICards";
import { ChartContainer } from "@/components/dashboard/ChartContainer";
import { InsightCards } from "@/components/dashboard/InsightCards";
import { ChatPanel } from "@/components/chat/ChatPanel";

export default function Home() {
  const { dataset } = useData();

  return (
    <div className="min-h-screen">
      <Topbar />

      <AnimatePresence mode="wait">
        {!dataset ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
          >
            <UploadZone />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="max-w-[1800px] mx-auto px-6 py-6"
          >
            <div className="flex gap-6">
              {/* Sidebar */}
              <Sidebar />

              {/* Main Content */}
              <main className="flex-1 min-w-0 space-y-6">
                <KPICards />
                <ChartContainer />
                <InsightCards />
              </main>

              {/* Chat Panel */}
              <div className="w-[380px] flex-shrink-0 hidden xl:block">
                <ChatPanel />
              </div>
            </div>

            {/* Mobile Chat - shown on small screens */}
            <div className="xl:hidden mt-6">
              <ChatPanel />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
