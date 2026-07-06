"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  Badge,
  PriceChange,
  LoadingSpinner,
  EmptyState,
} from "@/components/ui";

interface PatternResult {
  id: number;
  stockId: number;
  symbol: string;
  stockName: string;
  sector: string | null;
  patternName: string;
  patternType: string;
  confidence: number;
  description: string | null;
  lastPrice: number;
  change: number;
  changePercent: number;
}

export default function PatternsPage() {
  const [patterns, setPatterns] = useState<PatternResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "bullish" | "bearish" | "neutral">("all");

  useEffect(() => {
    fetch("/api/patterns")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setPatterns(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = patterns.filter(
    (p) => filter === "all" || p.patternType === filter
  );

  const bullishCount = patterns.filter((p) => p.patternType === "bullish").length;
  const bearishCount = patterns.filter((p) => p.patternType === "bearish").length;
  const neutralCount = patterns.filter((p) => p.patternType === "neutral").length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white">
          🔍 Auto Pattern Recognition
        </h1>
        <p className="text-slate-400 mt-1">
          Pola candlestick & chart pattern yang terdeteksi otomatis
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => setFilter(filter === "bullish" ? "all" : "bullish")}
          className={`p-4 rounded-2xl border transition ${
            filter === "bullish"
              ? "bg-green-500/10 border-green-500/30"
              : "bg-slate-800/50 border-slate-700/50 hover:border-green-500/30"
          }`}
        >
          <div className="text-2xl font-bold text-green-400">{bullishCount}</div>
          <div className="text-xs text-slate-400">Bullish</div>
        </button>
        <button
          onClick={() => setFilter(filter === "bearish" ? "all" : "bearish")}
          className={`p-4 rounded-2xl border transition ${
            filter === "bearish"
              ? "bg-red-500/10 border-red-500/30"
              : "bg-slate-800/50 border-slate-700/50 hover:border-red-500/30"
          }`}
        >
          <div className="text-2xl font-bold text-red-400">{bearishCount}</div>
          <div className="text-xs text-slate-400">Bearish</div>
        </button>
        <button
          onClick={() => setFilter(filter === "neutral" ? "all" : "neutral")}
          className={`p-4 rounded-2xl border transition ${
            filter === "neutral"
              ? "bg-yellow-500/10 border-yellow-500/30"
              : "bg-slate-800/50 border-slate-700/50 hover:border-yellow-500/30"
          }`}
        >
          <div className="text-2xl font-bold text-yellow-400">{neutralCount}</div>
          <div className="text-xs text-slate-400">Neutral</div>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<span className="text-3xl">🔎</span>}
          title="Tidak ada pola ditemukan"
          description="Tidak ada pola yang terdeteksi dengan filter saat ini."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <Card
              key={p.id}
              className={`hover:border-slate-600/70 transition cursor-pointer ${
                p.patternType === "bullish"
                  ? "glow-green"
                  : p.patternType === "bearish"
                  ? "glow-red"
                  : ""
              }`}
              onClick={() => (window.location.href = `/stocks/${p.stockId}`)}
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold ${
                        p.patternType === "bullish"
                          ? "bg-green-500/10 border border-green-500/20 text-green-400"
                          : p.patternType === "bearish"
                          ? "bg-red-500/10 border border-red-500/20 text-red-400"
                          : "bg-yellow-500/10 border border-yellow-500/20 text-yellow-400"
                      }`}
                    >
                      {p.symbol.slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{p.symbol}</div>
                      <div className="text-xs text-slate-400">{p.stockName}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-medium text-sm">
                      Rp {p.lastPrice.toLocaleString()}
                    </div>
                    <PriceChange change={p.change} changePercent={p.changePercent} />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Badge
                    variant={
                      p.patternType === "bullish"
                        ? "success"
                        : p.patternType === "bearish"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {p.patternType === "bullish"
                      ? "📈"
                      : p.patternType === "bearish"
                      ? "📉"
                      : "↔️"}{" "}
                    {p.patternName}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Confidence</span>
                    <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          p.confidence >= 80
                            ? "bg-green-500"
                            : p.confidence >= 60
                            ? "bg-yellow-500"
                            : "bg-red-500"
                        }`}
                        style={{ width: `${p.confidence}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-white">
                      {p.confidence}%
                    </span>
                  </div>
                </div>

                {p.description && (
                  <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                    {p.description}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
