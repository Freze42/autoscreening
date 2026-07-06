"use client";

import { useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  SignalBadge,
  PriceChange,
  LoadingSpinner,
  EmptyState,
  Badge,
} from "@/components/ui";

interface ScreenerResult {
  id: number;
  symbol: string;
  name: string;
  sector: string | null;
  compositeScore: number | null;
  signal: string | null;
  trendScore: number | null;
  momentumScore: number | null;
  volumeScore: number | null;
  patternScore: number | null;
  rsi: number | null;
  macd: number | null;
  lastPrice: number;
  change: number;
  changePercent: number;
  volume: number;
}

const SECTORS = [
  "Financials",
  "Consumer Staples",
  "Consumer Discretionary",
  "Telecommunications",
  "Energy",
  "Materials",
  "Healthcare",
  "Industrials",
  "Technology",
];

const SIGNALS = ["STRONG_BUY", "BUY", "NEUTRAL", "SELL", "STRONG_SELL"];

export default function ScreenerPage() {
  const [results, setResults] = useState<ScreenerResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [signal, setSignal] = useState("");
  const [sector, setSector] = useState("");
  const [minScore, setMinScore] = useState("");
  const [maxScore, setMaxScore] = useState("");
  const [minRSI, setMinRSI] = useState("");
  const [maxRSI, setMaxRSI] = useState("");

  const handleScreen = async () => {
    setLoading(true);
    setHasSearched(true);

    const criteria: Record<string, unknown> = {};
    if (signal) criteria.signal = signal;
    if (sector) criteria.sector = sector;
    if (minScore) criteria.minCompositeScore = parseFloat(minScore);
    if (maxScore) criteria.maxCompositeScore = parseFloat(maxScore);
    if (minRSI) criteria.minRSI = parseFloat(minRSI);
    if (maxRSI) criteria.maxRSI = parseFloat(maxRSI);

    try {
      const res = await fetch("/api/screener", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(criteria),
      });
      const data = await res.json();
      if (Array.isArray(data)) setResults(data);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSignal("");
    setSector("");
    setMinScore("");
    setMaxScore("");
    setMinRSI("");
    setMaxRSI("");
    setResults([]);
    setHasSearched(false);
  };

  const presets = [
    { name: "🐂 Strong Buy", fn: () => { setSignal("STRONG_BUY"); setSector(""); setMinScore(""); setMaxScore(""); setMinRSI(""); setMaxRSI(""); } },
    { name: "📈 Bullish Momentum", fn: () => { setSignal(""); setSector(""); setMinScore("30"); setMaxScore(""); setMinRSI("50"); setMaxRSI("70"); } },
    { name: "💰 Oversold (RSI < 30)", fn: () => { setSignal(""); setSector(""); setMinScore(""); setMaxScore(""); setMinRSI(""); setMaxRSI("30"); } },
    { name: "🏦 Blue Chip Bank", fn: () => { setSignal(""); setSector("Financials"); setMinScore(""); setMaxScore(""); setMinRSI(""); setMaxRSI(""); } },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white">Screener Saham</h1>
        <p className="text-slate-400 mt-1">Filter saham berdasarkan kriteria teknikal</p>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.name}
            onClick={() => { p.fn(); setTimeout(handleScreen, 100); }}
            className="px-4 py-2 rounded-xl bg-slate-800/50 border border-slate-700/50 text-sm text-slate-300 hover:text-white hover:border-brand-500/50 hover:bg-brand-500/5 transition"
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Filter Form */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-white">🔧 Kriteria Screening</h2>
        </CardHeader>
        <CardBody>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Sinyal</label>
              <select
                value={signal}
                onChange={(e) => setSignal(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">Semua</option>
                {SIGNALS.map((s) => (
                  <option key={s} value={s}>{s.replace("_", " ")}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">Sektor</label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">Semua</option>
                {SECTORS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">Skor Komposit Min</label>
              <input
                type="number"
                value={minScore}
                onChange={(e) => setMinScore(e.target.value)}
                placeholder="-100"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">Skor Komposit Max</label>
              <input
                type="number"
                value={maxScore}
                onChange={(e) => setMaxScore(e.target.value)}
                placeholder="100"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">RSI Min</label>
              <input
                type="number"
                value={minRSI}
                onChange={(e) => setMinRSI(e.target.value)}
                placeholder="0"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">RSI Max</label>
              <input
                type="number"
                value={maxRSI}
                onChange={(e) => setMaxRSI(e.target.value)}
                placeholder="100"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={handleScreen}
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-white font-semibold hover:from-brand-500 hover:to-brand-400 transition shadow-lg shadow-brand-500/25 disabled:opacity-50"
            >
              {loading ? "Mencari..." : "🔍 Jalankan Screening"}
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-2.5 rounded-xl border border-slate-600/50 text-slate-400 hover:text-white hover:bg-slate-700/50 transition"
            >
              Reset
            </button>
          </div>
        </CardBody>
      </Card>

      {/* Results */}
      {loading ? (
        <LoadingSpinner />
      ) : hasSearched && results.length === 0 ? (
        <EmptyState
          icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" /></svg>}
          title="Tidak ada hasil"
          description="Coba ubah kriteria screening Anda untuk mendapatkan hasil."
        />
      ) : results.length > 0 ? (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Hasil Screening
              </h2>
              <Badge variant="info">{results.length} saham ditemukan</Badge>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase">Saham</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Harga</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Perubahan</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-slate-400 uppercase hidden sm:table-cell">Trend</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-slate-400 uppercase hidden sm:table-cell">Momentum</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-slate-400 uppercase hidden md:table-cell">RSI</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Skor</th>
                  <th className="text-center px-6 py-3 text-xs font-semibold text-slate-400 uppercase">Sinyal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {results.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-slate-700/20 transition cursor-pointer"
                    onClick={() => (window.location.href = `/stocks/${r.id}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white text-sm">{r.symbol}</div>
                      <div className="text-xs text-slate-400">{r.sector}</div>
                    </td>
                    <td className="text-right px-4 py-4 text-white text-sm">
                      Rp {r.lastPrice.toLocaleString()}
                    </td>
                    <td className="text-right px-4 py-4">
                      <PriceChange change={r.change} changePercent={r.changePercent} />
                    </td>
                    <td className="text-center px-4 py-4 hidden sm:table-cell">
                      <span className={`text-sm font-medium ${(r.trendScore || 0) >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {r.trendScore}
                      </span>
                    </td>
                    <td className="text-center px-4 py-4 hidden sm:table-cell">
                      <span className={`text-sm font-medium ${(r.momentumScore || 0) >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {r.momentumScore}
                      </span>
                    </td>
                    <td className="text-center px-4 py-4 hidden md:table-cell">
                      <span className={`text-sm ${(r.rsi || 50) > 70 ? "text-red-400" : (r.rsi || 50) < 30 ? "text-green-400" : "text-slate-300"}`}>
                        {r.rsi?.toFixed(1)}
                      </span>
                    </td>
                    <td className="text-center px-4 py-4">
                      <span className={`text-sm font-bold ${
                        (r.compositeScore || 0) >= 20 ? "text-green-400" :
                        (r.compositeScore || 0) >= -20 ? "text-yellow-400" : "text-red-400"
                      }`}>
                        {r.compositeScore}
                      </span>
                    </td>
                    <td className="text-center px-6 py-4">
                      {r.signal && <SignalBadge signal={r.signal} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
