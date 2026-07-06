"use client";

import { useEffect, useState, use } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  SignalBadge,
  PriceChange,
  Badge,
  ScoreGauge,
  LoadingSpinner,
  formatNumber,
} from "@/components/ui";
import { StockChart } from "@/components/StockChart";
import { VolumeChart } from "@/components/VolumeChart";

interface StockDetail {
  stock: {
    id: number;
    symbol: string;
    name: string;
    sector: string | null;
    exchange: string | null;
  };
  prices: {
    date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }[];
  technicalScore: {
    trendScore: number;
    momentumScore: number;
    volumeScore: number;
    patternScore: number;
    compositeScore: number;
    signal: string;
    rsi: number | null;
    macd: number | null;
    macdSignal: number | null;
    sma20: number | null;
    sma50: number | null;
    ema12: number | null;
    ema26: number | null;
    bollingerUpper: number | null;
    bollingerLower: number | null;
    atr: number | null;
  } | null;
  supportResistance: {
    id: number;
    level: number;
    type: string;
    strength: number;
    touchCount: number;
  }[];
  patterns: {
    id: number;
    patternName: string;
    patternType: string;
    confidence: number;
    description: string | null;
  }[];
  lastPrice: number;
  change: number;
  changePercent: number;
}

export default function StockDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<StockDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/stocks/${id}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-white">Stock not found</div>;

  const { stock, prices, technicalScore, supportResistance, patterns } = data;
  const supports = supportResistance.filter((sr) => sr.type === "support");
  const resistances = supportResistance.filter((sr) => sr.type === "resistance");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <a href="/stocks" className="text-slate-400 hover:text-white transition">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </a>
            <h1 className="text-2xl lg:text-3xl font-bold text-white">{stock.symbol}</h1>
            {technicalScore && <SignalBadge signal={technicalScore.signal} />}
          </div>
          <p className="text-slate-400 mt-1 ml-8">{stock.name} · {stock.sector} · {stock.exchange}</p>
        </div>
        <div className="text-right ml-8 sm:ml-0">
          <div className="text-3xl font-bold text-white">Rp {data.lastPrice.toLocaleString()}</div>
          <PriceChange change={data.change} changePercent={data.changePercent} />
        </div>
      </div>

      {/* Composite Score */}
      {technicalScore && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="col-span-2 lg:col-span-1 border-brand-500/20">
            <CardBody className="p-5">
              <ScoreGauge score={technicalScore.compositeScore} label="Skor Komposit" size="lg" />
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-5">
              <ScoreGauge score={technicalScore.trendScore} label="Trend" size="sm" />
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-5">
              <ScoreGauge score={technicalScore.momentumScore} label="Momentum" size="sm" />
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-5">
              <ScoreGauge score={technicalScore.volumeScore} label="Volume" size="sm" />
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-5">
              <ScoreGauge score={technicalScore.patternScore} label="Pattern" size="sm" />
            </CardBody>
          </Card>
        </div>
      )}

      {/* Price Chart */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-white">📈 Grafik Harga</h2>
        </CardHeader>
        <CardBody>
          <StockChart
            prices={prices}
            sma20={technicalScore?.sma20 || undefined}
            sma50={technicalScore?.sma50 || undefined}
            bollingerUpper={technicalScore?.bollingerUpper || undefined}
            bollingerLower={technicalScore?.bollingerLower || undefined}
            supports={supports.map((s) => s.level)}
            resistances={resistances.map((r) => r.level)}
          />
        </CardBody>
      </Card>

      {/* Volume Chart */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-white">📊 Smart Volume Analysis</h2>
        </CardHeader>
        <CardBody>
          <VolumeChart prices={prices} />
        </CardBody>
      </Card>

      {/* Technical Indicators + S/R + Patterns */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Technical Indicators */}
        {technicalScore && (
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-white">📐 Indikator Teknikal</h2>
            </CardHeader>
            <div className="divide-y divide-slate-700/50">
              {[
                { label: "RSI (14)", value: technicalScore.rsi?.toFixed(2), warn: (technicalScore.rsi || 50) > 70 ? "Overbought" : (technicalScore.rsi || 50) < 30 ? "Oversold" : null },
                { label: "MACD", value: technicalScore.macd?.toFixed(2) },
                { label: "MACD Signal", value: technicalScore.macdSignal?.toFixed(2) },
                { label: "SMA 20", value: technicalScore.sma20?.toLocaleString() },
                { label: "SMA 50", value: technicalScore.sma50?.toLocaleString() },
                { label: "EMA 12", value: technicalScore.ema12?.toLocaleString() },
                { label: "EMA 26", value: technicalScore.ema26?.toLocaleString() },
                { label: "BB Upper", value: technicalScore.bollingerUpper?.toLocaleString() },
                { label: "BB Lower", value: technicalScore.bollingerLower?.toLocaleString() },
                { label: "ATR", value: technicalScore.atr?.toFixed(2) },
              ].map((ind) => (
                <div key={ind.label} className="px-6 py-3 flex items-center justify-between">
                  <span className="text-sm text-slate-400">{ind.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{ind.value || "—"}</span>
                    {ind.warn && (
                      <Badge variant={ind.warn === "Overbought" ? "danger" : "success"}>
                        {ind.warn}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Support & Resistance */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-white">🎯 Support & Resistance</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-red-400 mb-2 flex items-center gap-2">
                <span className="w-3 h-0.5 bg-red-400" /> Resistance
              </h3>
              {resistances.length === 0 ? (
                <p className="text-xs text-slate-500">Tidak ditemukan</p>
              ) : (
                <div className="space-y-2">
                  {resistances.map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-sm">
                      <span className="text-white font-medium">
                        Rp {r.level.toLocaleString()}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-red-500 rounded-full"
                            style={{ width: `${r.strength}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-400">{r.touchCount}x</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-700/50 pt-4">
              <div className="text-center py-2">
                <span className="text-lg font-bold text-brand-400">
                  Rp {data.lastPrice.toLocaleString()}
                </span>
                <span className="text-xs text-slate-400 ml-2">Harga Saat Ini</span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-green-400 mb-2 flex items-center gap-2">
                <span className="w-3 h-0.5 bg-green-400" /> Support
              </h3>
              {supports.length === 0 ? (
                <p className="text-xs text-slate-500">Tidak ditemukan</p>
              ) : (
                <div className="space-y-2">
                  {supports.map((s) => (
                    <div key={s.id} className="flex items-center justify-between text-sm">
                      <span className="text-white font-medium">
                        Rp {s.level.toLocaleString()}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{ width: `${s.strength}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-400">{s.touchCount}x</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardBody>
        </Card>

        {/* Detected Patterns */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-white">🔍 Pola Terdeteksi</h2>
          </CardHeader>
          {patterns.length === 0 ? (
            <CardBody>
              <div className="text-center py-8">
                <div className="text-4xl mb-2">🔎</div>
                <p className="text-sm text-slate-400">Tidak ada pola yang terdeteksi saat ini</p>
              </div>
            </CardBody>
          ) : (
            <div className="divide-y divide-slate-700/50">
              {patterns.map((p) => (
                <div key={p.id} className="px-6 py-4">
                  <div className="flex items-center justify-between mb-1">
                    <Badge
                      variant={
                        p.patternType === "bullish"
                          ? "success"
                          : p.patternType === "bearish"
                          ? "danger"
                          : "warning"
                      }
                    >
                      {p.patternType === "bullish" ? "📈" : p.patternType === "bearish" ? "📉" : "↔️"}{" "}
                      {p.patternName}
                    </Badge>
                    <span className="text-xs text-slate-400">{p.confidence}%</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{p.description}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
