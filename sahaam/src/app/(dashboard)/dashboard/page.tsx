"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  SignalBadge,
  PriceChange,
  LoadingSpinner,
  Badge,
  formatNumber,
} from "@/components/ui";

interface DashboardData {
  totalStocks: number;
  signalCounts: Record<string, number>;
  topBullish: StockItem[];
  topBearish: StockItem[];
  recentPatterns: PatternItem[];
  sectors: { name: string; count: number; avgScore: number }[];
}

interface StockItem {
  id: number;
  symbol: string;
  name: string;
  sector: string | null;
  compositeScore: number | null;
  signal: string | null;
  lastPrice: number;
  change: number;
  changePercent: number;
  volume: number;
}

interface PatternItem {
  id: number;
  symbol: string;
  stockName: string;
  patternName: string;
  patternType: string;
  confidence: number;
  description: string | null;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  const signalItems = [
    { key: "STRONG_BUY", label: "Strong Buy", color: "text-green-400", bg: "bg-green-500/10", icon: "🟢" },
    { key: "BUY", label: "Buy", color: "text-green-300", bg: "bg-green-500/5", icon: "🟩" },
    { key: "NEUTRAL", label: "Neutral", color: "text-yellow-400", bg: "bg-yellow-500/10", icon: "🟡" },
    { key: "SELL", label: "Sell", color: "text-red-300", bg: "bg-red-500/5", icon: "🟥" },
    { key: "STRONG_SELL", label: "Strong Sell", color: "text-red-400", bg: "bg-red-500/10", icon: "🔴" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">
          Ringkasan analisis teknikal untuk {data.totalStocks} saham
        </p>
      </div>

      {/* Signal Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {signalItems.map((s) => (
          <Card key={s.key} className="hover:border-slate-600/50 transition">
            <CardBody className="p-4 text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className={`text-2xl font-bold ${s.color}`}>
                {data.signalCounts[s.key] || 0}
              </div>
              <div className="text-xs text-slate-400 mt-1">{s.label}</div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Top Movers Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Bullish */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              Top Bullish Saham
            </h2>
          </CardHeader>
          <div className="divide-y divide-slate-700/50">
            {data.topBullish.map((stock) => (
              <a
                key={stock.id}
                href={`/stocks/${stock.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-slate-700/20 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 font-bold text-sm">
                    {stock.symbol.slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-semibold text-white">{stock.symbol}</div>
                    <div className="text-xs text-slate-400">{stock.name}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-medium">
                    Rp {stock.lastPrice.toLocaleString()}
                  </div>
                  <PriceChange
                    change={stock.change}
                    changePercent={stock.changePercent}
                  />
                </div>
              </a>
            ))}
          </div>
        </Card>

        {/* Top Bearish */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Top Bearish Saham
            </h2>
          </CardHeader>
          <div className="divide-y divide-slate-700/50">
            {data.topBearish.map((stock) => (
              <a
                key={stock.id}
                href={`/stocks/${stock.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-slate-700/20 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 font-bold text-sm">
                    {stock.symbol.slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-semibold text-white">{stock.symbol}</div>
                    <div className="text-xs text-slate-400">{stock.name}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-medium">
                    Rp {stock.lastPrice.toLocaleString()}
                  </div>
                  <PriceChange
                    change={stock.change}
                    changePercent={stock.changePercent}
                  />
                </div>
              </a>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Patterns & Sectors */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Patterns */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              🔍 Pola Terdeteksi
            </h2>
          </CardHeader>
          <div className="divide-y divide-slate-700/50 max-h-96 overflow-y-auto">
            {data.recentPatterns.map((p) => (
              <div
                key={p.id}
                className="px-6 py-4 hover:bg-slate-700/20 transition"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{p.symbol}</span>
                    <Badge
                      variant={
                        p.patternType === "bullish"
                          ? "success"
                          : p.patternType === "bearish"
                          ? "danger"
                          : "warning"
                      }
                    >
                      {p.patternName}
                    </Badge>
                  </div>
                  <span className="text-sm text-slate-400">
                    {p.confidence}% confidence
                  </span>
                </div>
                <p className="text-xs text-slate-400">{p.description}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Sector Breakdown */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-white">📊 Sektor</h2>
          </CardHeader>
          <div className="divide-y divide-slate-700/50">
            {data.sectors.map((s) => (
              <div
                key={s.name}
                className="px-6 py-3 flex items-center justify-between"
              >
                <div>
                  <div className="text-sm font-medium text-white">{s.name}</div>
                  <div className="text-xs text-slate-400">{s.count} saham</div>
                </div>
                <div
                  className={`text-sm font-semibold ${
                    s.avgScore >= 20
                      ? "text-green-400"
                      : s.avgScore >= -20
                      ? "text-yellow-400"
                      : "text-red-400"
                  }`}
                >
                  {s.avgScore > 0 ? "+" : ""}
                  {s.avgScore}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
