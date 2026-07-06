"use client";

import { useEffect, useState } from "react";
import {
  Card,
  SignalBadge,
  PriceChange,
  LoadingSpinner,
  EmptyState,
  formatNumber,
} from "@/components/ui";

interface Stock {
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
  rsi: number | null;
  trendScore: number | null;
  momentumScore: number | null;
}

export default function StocksPage() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"composite" | "change" | "volume">("composite");

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    fetch(`/api/stocks?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setStocks(data);
      })
      .finally(() => setLoading(false));
  }, [search]);

  const sorted = [...stocks].sort((a, b) => {
    if (sortBy === "composite") return (b.compositeScore || 0) - (a.compositeScore || 0);
    if (sortBy === "change") return b.changePercent - a.changePercent;
    return b.volume - a.volume;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white">Daftar Saham</h1>
        <p className="text-slate-400 mt-1">Semua saham dengan analisis teknikal otomatis</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari simbol atau nama saham..."
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="composite">Urutkan: Skor Komposit</option>
          <option value="change">Urutkan: Perubahan %</option>
          <option value="volume">Urutkan: Volume</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>}
          title="Tidak ditemukan"
          description="Tidak ada saham yang sesuai dengan pencarian Anda."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Saham</th>
                  <th className="text-right px-4 py-4 text-xs font-semibold text-slate-400 uppercase">Harga</th>
                  <th className="text-right px-4 py-4 text-xs font-semibold text-slate-400 uppercase">Perubahan</th>
                  <th className="text-right px-4 py-4 text-xs font-semibold text-slate-400 uppercase hidden md:table-cell">Volume</th>
                  <th className="text-right px-4 py-4 text-xs font-semibold text-slate-400 uppercase hidden lg:table-cell">RSI</th>
                  <th className="text-center px-4 py-4 text-xs font-semibold text-slate-400 uppercase hidden sm:table-cell">Skor</th>
                  <th className="text-center px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Sinyal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {sorted.map((stock) => (
                  <tr
                    key={stock.id}
                    className="hover:bg-slate-700/20 transition cursor-pointer"
                    onClick={() => (window.location.href = `/stocks/${stock.id}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-xs">
                          {stock.symbol.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-semibold text-white text-sm">{stock.symbol}</div>
                          <div className="text-xs text-slate-400 truncate max-w-32">{stock.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-right px-4 py-4 text-white font-medium text-sm">
                      Rp {stock.lastPrice.toLocaleString()}
                    </td>
                    <td className="text-right px-4 py-4">
                      <PriceChange change={stock.change} changePercent={stock.changePercent} />
                    </td>
                    <td className="text-right px-4 py-4 text-sm text-slate-300 hidden md:table-cell">
                      {formatNumber(stock.volume)}
                    </td>
                    <td className="text-right px-4 py-4 text-sm hidden lg:table-cell">
                      <span className={
                        (stock.rsi || 50) > 70 ? "text-red-400" :
                        (stock.rsi || 50) < 30 ? "text-green-400" : "text-slate-300"
                      }>
                        {stock.rsi?.toFixed(1) || "—"}
                      </span>
                    </td>
                    <td className="text-center px-4 py-4 hidden sm:table-cell">
                      <span className={`text-sm font-bold ${
                        (stock.compositeScore || 0) >= 20 ? "text-green-400" :
                        (stock.compositeScore || 0) >= -20 ? "text-yellow-400" : "text-red-400"
                      }`}>
                        {stock.compositeScore ?? "—"}
                      </span>
                    </td>
                    <td className="text-center px-6 py-4">
                      {stock.signal ? <SignalBadge signal={stock.signal} /> : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
