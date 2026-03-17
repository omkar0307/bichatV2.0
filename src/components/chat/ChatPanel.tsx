"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageSquare, Bot, User, Sparkles, Code2, X, Loader2, Mic } from "lucide-react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useData } from "@/components/providers/DataProvider";
import { BarChartView } from "@/components/charts/BarChartView";
import { LineChartView } from "@/components/charts/LineChartView";
import { PieChartView } from "@/components/charts/PieChartView";
import { AreaChartView } from "@/components/charts/AreaChartView";

function ChatChart({ config }: { config: any }) {
  if (!config?.rows?.length) return null;
  const chartMap: Record<string, React.FC<any>> = {
    bar: BarChartView,
    line: LineChartView,
    pie: PieChartView,
    area: AreaChartView,
  };
  const Chart = chartMap[config.type] || BarChartView;
  return (
    <div className="mt-3 rounded-xl overflow-hidden bg-white/[0.02] p-3">
      <Chart config={config} />
    </div>
  );
}

export function ChatPanel() {
  const { messages, isChatLoading, askQuestion, dataset } = useData();
  const [input, setInput] = useState("");
  const [showSQL, setShowSQL] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } = useSpeechRecognition();

  // Keep track of the text that existed before the current recording session started
  const [baseInput, setBaseInput] = useState("");

  useEffect(() => {
    if (listening) {
      setInput(baseInput + (baseInput ? " " : "") + transcript);
    }
  }, [transcript, listening, baseInput]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isChatLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (listening) {
      SpeechRecognition.stopListening();
      resetTranscript();
    }
    const q = input.trim();
    if (!q || isChatLoading) return;
    setInput("");
    setBaseInput("");
    await askQuestion(q);
  };

  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
      setBaseInput(input.trim());
      resetTranscript();
    } else {
      setBaseInput(input.trim());
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      SpeechRecognition.stopListening();
      resetTranscript();
    };
  }, [resetTranscript]);

  if (!dataset) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="glass-card flex flex-col h-[calc(100vh-8rem)] sticky top-24"
    >
      {/* Header */}
      <div className="p-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="kpi-icon-bg w-8 h-8">
            <MessageSquare className="w-4 h-4 text-brand-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">AI Chat</h3>
            <p className="text-xs text-white/30">Ask questions about your data</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3">
            <Sparkles className="w-10 h-10 text-brand-400/40" />
            <div>
              <p className="text-white/40 text-sm font-medium">Ask anything about your data</p>
              <p className="text-white/20 text-xs mt-1">
                Try: &quot;What is the total revenue by channel?&quot;
              </p>
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div className="w-7 h-7 rounded-lg bg-brand-600/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-brand-400" />
                </div>
              )}

              <div className={`max-w-[85%] ${msg.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}`}>
                <p className="text-white/90 leading-relaxed">{msg.content}</p>

                {msg.chartData && <ChatChart config={msg.chartData} />}

                {msg.sql && (
                  <button
                    onClick={() => setShowSQL(showSQL === msg.id ? null : msg.id)}
                    className="flex items-center gap-1 mt-2 text-xs text-brand-400/60 hover:text-brand-400 transition-colors"
                  >
                    <Code2 className="w-3 h-3" />
                    {showSQL === msg.id ? "Hide SQL" : "View SQL"}
                  </button>
                )}

                <AnimatePresence>
                  {showSQL === msg.id && msg.sql && (
                    <motion.pre
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-2 p-2 rounded-lg bg-black/30 text-xs text-accent-cyan/80 overflow-x-auto font-mono"
                    >
                      {msg.sql}
                    </motion.pre>
                  )}
                </AnimatePresence>
              </div>

              {msg.role === "user" && (
                <div className="w-7 h-7 rounded-lg bg-brand-600/30 flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4 text-white/60" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isChatLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2"
          >
            <div className="w-7 h-7 rounded-lg bg-brand-600/20 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-brand-400" />
            </div>
            <div className="chat-bubble-ai flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-brand-400 animate-spin" />
              <span className="text-white/40 text-sm">Analyzing your data...</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-white/[0.06]">
        {listening && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex items-center gap-2 mb-2 text-xs font-medium text-accent-rose"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-rose opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-rose"></span>
            </span>
            Listening...
          </motion.div>
        )}
        <div className="flex gap-2 items-center">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your data..."
            className="flex-1 bg-white/[0.05] rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none border border-white/[0.08] focus:border-brand-500/50 transition-colors"
            disabled={isChatLoading}
          />
          {browserSupportsSpeechRecognition && (
            <button
              type="button"
              onClick={toggleListening}
              className={`p-3 rounded-xl transition-all duration-200 relative ${
                listening
                  ? "bg-accent-rose/20 text-accent-rose"
                  : "bg-white/[0.05] hover:bg-white/10 text-white/60 hover:text-white"
              }`}
              title={listening ? "Stop recording" : "Start recording"}
            >
              <Mic className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={!input.trim() || isChatLoading}
            className="bg-brand-600 hover:bg-brand-500 disabled:bg-white/10 disabled:text-white/20 rounded-xl p-3 transition-all duration-200"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </motion.div>
  );
}
