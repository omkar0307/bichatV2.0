"use client";

import React, { useCallback, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, X } from "lucide-react";
import { useData } from "@/components/providers/DataProvider";

export function UploadZone() {
  const { uploadCSV, isUploading, uploadProgress } = useData();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    if (!file.name.endsWith(".csv")) {
      setError("Please upload a CSV file");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("File size must be under 50MB");
      return;
    }
    setSelectedFile(file);
    try {
      await uploadCSV(file);
    } catch (err: any) {
      setError(err.message || "Upload failed");
      setSelectedFile(null);
    }
  }, [uploadCSV]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleClick = () => inputRef.current?.click();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const getStatusText = (progress: number) => {
    if (progress <= 20) return "Parsing CSV structure...";
    if (progress <= 50) return "Creating database table...";
    if (progress <= 80) return "Inserting rows...";
    if (progress < 100) return "Finalizing dataset...";
    return "Done! Loading dashboard...";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center justify-center min-h-[80vh] px-4"
    >
      <div className="w-full max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl font-bold gradient-text mb-3">BICHAT</h1>
          <p className="text-lg text-white/50">
            Upload your data. Ask questions. Get instant insights.
          </p>
        </motion.div>

        {/* Drop Zone */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
          className={`
            relative cursor-pointer rounded-3xl border-2 border-dashed p-16
            transition-all duration-300 group
            ${isDragging
              ? "border-accent-blue bg-accent-blue/10 scale-[1.02]"
              : "border-white/15 hover:border-white/30 hover:bg-white/[0.02]"
            }
            ${isUploading ? "pointer-events-none" : ""}
          `}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleInputChange}
          />

          <div className="flex flex-col items-center gap-5">
            <AnimatePresence mode="wait">
              {isUploading ? (
                <motion.div
                  key="uploading"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="w-full max-w-md mx-auto aspect-auto flex flex-col items-center p-8 bg-white/[0.02] border border-white/10 rounded-3xl backdrop-blur-xl"
                >
                  <style>{`
                    @keyframes shimmer {
                      100% { transform: translateX(100%); }
                    }
                  `}</style>
                  <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
                    {/* Rotating ring */}
                    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent-blue/80 border-r-accent-cyan/80 animate-spin" style={{ animationDuration: "1.5s" }} />
                    <div className="absolute inset-1 rounded-full border border-white/5" />
                    {/* Pulsing icon */}
                    <FileSpreadsheet className="w-10 h-10 text-accent-cyan animate-pulse drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
                  </div>
                  
                  <div className="text-center w-full mb-8">
                    <p className="text-white font-medium text-lg mb-2">{selectedFile?.name}</p>
                    <p className="text-accent-blue/80 text-sm font-medium">{getStatusText(uploadProgress)}</p>
                  </div>
                  
                  {/* Progress bar Container */}
                  <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden relative border border-white/5">
                    {/* Shimmer sweep effect inside the filled bar */}
                    <div 
                      className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-brand-600 via-accent-cyan to-brand-500 overflow-hidden"
                      style={{ width: `${uploadProgress}%`, transition: "width 0.4s ease" }}
                    >
                      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
                    </div>
                  </div>
                  
                  <p className="mt-4 font-mono text-xl font-bold text-white/90">
                    {Math.round(uploadProgress)}%
                  </p>
                </motion.div>
              ) : uploadProgress === 100 ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center gap-3"
                >
                  <CheckCircle2 className="w-16 h-16 text-accent-emerald" />
                  <p className="text-accent-emerald font-medium">Upload complete!</p>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center gap-4"
                >
                  <div className={`
                    kpi-icon-bg w-20 h-20 transition-all duration-300
                    ${isDragging ? "scale-110" : "group-hover:scale-105"}
                  `}>
                    <Upload className={`w-10 h-10 transition-colors ${isDragging ? "text-accent-blue" : "text-white/50 group-hover:text-white/70"}`} />
                  </div>
                  <div className="text-center">
                    <p className="text-white font-medium mb-1">
                      Drop your CSV here or <span className="text-accent-blue">browse</span>
                    </p>
                    <p className="text-white/30 text-sm">CSV files up to 50MB</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 p-3 rounded-xl bg-accent-rose/10 border border-accent-rose/20 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-accent-rose flex-shrink-0" />
              <span className="text-sm text-accent-rose">{error}</span>
              <button onClick={(e) => { e.stopPropagation(); setError(null); }} className="ml-auto">
                <X className="w-4 h-4 text-accent-rose/60 hover:text-accent-rose" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
