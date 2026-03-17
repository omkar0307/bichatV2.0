"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { generateId } from "@/lib/utils";
import type { DatasetInfo, DataRow, ChartData, KPIStats, ChatMessage } from "@/lib/types";

interface DataContextType {
  // NEW STATE DEFINED BY USER
  data: DataRow[];
  schema: string[];
  activeIntent: string | null;
  activeView: "dashboard" | "bar" | "line" | "pie" | "area" | "table";

  datasetLoaded: boolean;
  datasetId: string | null;

  xKey: string | null;
  yKey: string | null;

  kpis: KPIStats | null;

  // Additional context for UI 
  dataset: DatasetInfo | null;
  isUploading: boolean;
  uploadProgress: number;
  isLoadingInsights: boolean;
  messages: ChatMessage[];
  isChatLoading: boolean;

  // Actions
  uploadCSV: (file: File) => Promise<void>;
  askQuestion: (question: string) => Promise<void>;
  
  clearData: () => void;
  setData: (rows: DataRow[]) => void;
  setKpis: (stats: KPIStats) => void;
  setActiveView: (view: "dashboard" | "bar" | "line" | "pie" | "area" | "table") => void;
  setKeys: (xKey: string | null, yKey: string | null) => void;
}

const DataContext = createContext<DataContextType | null>(null);

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}



export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DataRow[]>([]);
  const [schema, setSchema] = useState<string[]>([]);
  const [activeIntent, setActiveIntent] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<"dashboard" | "bar" | "line" | "pie" | "area" | "table">("dashboard");
  const [datasetId, setDatasetId] = useState<string | null>(null);
  const [xKey, setXKey] = useState<string | null>(null);
  const [yKey, setYKey] = useState<string | null>(null);
  const [kpis, setKpis] = useState<KPIStats | null>(null);

  const [dataset, setDataset] = useState<DatasetInfo | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  const datasetLoaded = !!datasetId;

  const setKeys = useCallback((newX: string | null, newY: string | null) => {
    setXKey(newX);
    setYKey(newY);
  }, []);

  const kpiCallGuard = useRef(false);

  const uploadCSV = useCallback(async (file: File) => {
    setIsUploading(true);
    setUploadProgress(10);

    try {
      const text = await file.text();
      setUploadProgress(30);

      const formData = new FormData();
      formData.append("file", file);

      const { data, error } = await supabase.functions.invoke("upload-csv", {
        body: formData,
      });

      setUploadProgress(60);

      if (error) {
        throw new Error(error.message || "Upload failed");
      }
      setUploadProgress(80);
      // Fetch row_count from datasets table directly as user requested
      const { data: dbData } = await supabase.from('datasets').select('row_count').eq('id', data.datasetId).single();
      const actualRowCount = dbData?.row_count || data.rowCount || 0;

      const datasetInfo: DatasetInfo = {
        id: data.datasetId,
        tableName: data.tableName || "",
        fileName: file.name,
        columns: Array.isArray(data.schema) 
          ? (typeof data.schema[0] === 'string' 
             ? data.schema.map((col: string) => ({ name: col, type: "Unknown" }))
             : data.schema)
          : [],
        rowCount: actualRowCount,
        sampleRows: data.sampleRows || [],
      };

      setDataset(datasetInfo);
      setDatasetId(datasetInfo.id);
      setSchema(datasetInfo.columns.map(c => c.name));
      setData(datasetInfo.sampleRows);
      setUploadProgress(100);

      // Auto-fetch KPIs
      if (!kpiCallGuard.current) {
        kpiCallGuard.current = true;
        fetchKPIs(datasetInfo);
      }
    } catch (err) {
      console.error("Upload error:", err);
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, []);

  const fetchKPIs = async (ds: DatasetInfo) => {
    setIsLoadingInsights(true);
    try {
      const { data, error } = await supabase.functions.invoke("get-kpis", {
        body: { datasetId: ds.id },
      });

      if (error) throw new Error(error.message || "KPI fetch failed");

      let newData = data;
      // Depending on if data stringified or obj
      if (typeof data === "string") newData = JSON.parse(data);

      const formatCurrency = (val: any) => {
        const num = Number(val);
        if (isNaN(num)) return "—";
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(num);
      };

      const formatNumber = (val: any) => {
        const num = Number(val);
        if (isNaN(num)) return "—";
        return num.toLocaleString('en-US');
      };

      if (!newData.charts?.bar?.rows?.length) {
        console.error("Chart data missing: Supabase response did not populate kpis.charts.bar");
      }

      // Coerce chart row values to JavaScript Numbers
      // Postgres driver may return BigInt/string for ROUND(...)::numeric
      // Recharts requires actual Number types for rendering
      const coerceRows = (rows: any[], yKey: string) => {
        if (!Array.isArray(rows)) return [];
        return rows.map((row: any) => {
          const coerced = { ...row };
          if (coerced[yKey] !== undefined) {
            coerced[yKey] = Number(coerced[yKey]);
          }
          return coerced;
        });
      };

      const newKpis: KPIStats = {
        totalRevenue: newData.totalRevenue !== null ? formatCurrency(newData.totalRevenue) : "—",
        topCampaign: newData.topCampaign?.campaign || "—",
        topClicks: "—", // Will be filled by other means if available
        avgRoi: newData.averageROI !== null ? `${Number(newData.averageROI).toLocaleString('en-US')}x` : "—",
        bestChannel: newData.bestChannel?.channel || "—",
        bestChannelRev: newData.bestChannel?.revenue !== undefined ? formatCurrency(newData.bestChannel?.revenue) : "—",
        charts: newData.charts ? {
          bar: newData.charts.bar ? { title: newData.charts.bar.title || "Revenue by Campaign Type", rows: coerceRows(newData.charts.bar.rows, newData.charts.bar.yKey), xKey: newData.charts.bar.xKey, yKey: newData.charts.bar.yKey } : null,
          line: newData.charts.line ? { title: newData.charts.line.title, rows: coerceRows(newData.charts.line.rows, newData.charts.line.yKey), xKey: newData.charts.line.xKey, yKey: newData.charts.line.yKey } : null,
          pie: newData.charts.pie ? { title: newData.charts.pie.title, rows: coerceRows(newData.charts.pie.rows, newData.charts.pie.yKey), xKey: newData.charts.pie.xKey, yKey: newData.charts.pie.yKey } : null,
        } : undefined
      };
      
      setKpis(newKpis);
    } catch (err) {
      console.error("Supabase data retrieval failed — verify get-kpis endpoint response", err);
    } finally {
      setIsLoadingInsights(false);
    }
  };

  const askQuestion = useCallback(async (question: string) => {
    if (!dataset) return;

    const userMsg: ChatMessage = {
      id: generateId(),
      role: "user",
      content: question,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsChatLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("query-ai", {
        body: { datasetId: dataset.id, question },
      });

      if (error) throw new Error(error.message || "Chat request failed");

      let newData = data;
      if (typeof data === "string") newData = JSON.parse(data);

      const aiMsg: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: newData.answer || "Here are the results:",
        timestamp: new Date(),
        chartData: newData.chartData ? {
          type: newData.chartData.chartType || "bar",
          title: "Query Result",
          xKey: newData.chartData.xKey,
          yKey: newData.chartData.yKey,
          rows: newData.chartData.rows || [],
        } : undefined,
      };

      setMessages((prev) => [...prev, aiMsg]);
      
      if (newData.chartData) {
        setActiveView(newData.chartData.chartType || "bar");
        setKeys(newData.chartData.xKey, newData.chartData.yKey);
        setData(newData.chartData.rows || []);
      } else if (newData.showDashboard) {
        setActiveView("dashboard");
      }
    } catch (err) {
      console.error("Chat error:", err);
      const errorMsg: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: "Sorry, I encountered an error processing your question. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsChatLoading(false);
    }
  }, [dataset]);

  const clearData = useCallback(() => {
    setDataset(null);
    setDatasetId(null);
    setData([]);
    setSchema([]);
    setActiveIntent(null);
    setActiveView("dashboard");
    setXKey(null);
    setYKey(null);
    setKpis(null);
    setMessages([]);
    kpiCallGuard.current = false;
    setUploadProgress(0);
  }, []);

  return (
    <DataContext.Provider
      value={{
        data,
        schema,
        activeIntent,
        activeView,
        datasetLoaded,
        datasetId,
        xKey,
        yKey,
        kpis,
        dataset,
        isUploading,
        uploadProgress,
        isLoadingInsights,
        messages,
        isChatLoading,
        uploadCSV,
        askQuestion,
        clearData,
        setData,
        setKpis,
        setActiveView,
        setKeys,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
