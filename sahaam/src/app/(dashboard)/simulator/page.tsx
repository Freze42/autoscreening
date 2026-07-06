"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  LoadingSpinner,
  Badge,
} from "@/components/ui";
import { SimulationChart } from "@/components/SimulationChart";

interface Stock {
  id: number;
  symbol: string;
  name: string;
  lastPrice: number;
}

interface SimResult {
  startPrice: number;
  simulation: { date: string; price: number; change: number }[];
  finalPrice: number;
  totalReturn: number;
}

export default function SimulatorPage() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedStock, setSelectedStock] = useState<number | null>(null);
  const [days, setDays] = useState(30);
  const [volatility, setVolatility] = useState(2);
  const [drift, setDrift] = useState(0.03);
  const [simResult, setSimResult] = useState<SimResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [stocksLoading, setStocksLoading] = useState(true);
  const [simCount, setSimCount] = useState(0);

  useEffect(() => {
    fetch("/api/stocks")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setStocks(data);
          if (data.length > 0) setSelectedStock(data[0].id);
        }
      })
      .finally(() => setStocksLoading(false));
  }, []);

  const runSimulation = async () => {
    if (!selectedStock) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/stocks/${selectedStock}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          days,
          volatility: volatility / 100,
          drift: drift / 100 / 365,
        }),
      });
      const data = await res.json();
      setSimResult(data);
      setSimCount((c) => c + 1);
    } finally {
      setLoading(false);
    }
  };

  const selectedStockData = stocks.find((s) => s.id === selectedStock);

  if (stocksLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white">
          🎮 Simulator Pergerakan Harga
        </h1>
        <p className="text-slate-400 mt-1">
          Simulasi Monte Carlo untuk prediksi pergerakan harga saham
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Controls */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-white">⚙️ Parameter Simulasi</h2>
          </CardHeader>
          <CardBody className="space-y-5">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Pilih Saham</label>
              <select
                value={selectedStock || ""}
                onChange={(e) => setSelectedStock(parseInt(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {stocks.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.symbol} - {s.name}
                  </option>
                ))}
              </select>
              {selectedStockData && (
                <p className="text-xs text-slate-400 mt-1">
                  Harga saat ini: Rp {selectedStockData.lastPrice.toLocaleString()}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Jumlah Hari: <span className="text-white font-medium">{days}</span>
              </label>
              <input
                type="range"
                min={5}
                max={180}
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value))}
                className="w-full accent-brand-500"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>5 hari</span>
                <span>180 hari</span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Volatilitas: <span className="text-white font-medium">{volatility}%</span>
              </label>
              <input
                type="range"
                min={0.5}
                max={10}
                step={0.5}
                value={volatility}
                onChange={(e) => setVolatility(parseFloat(e.target.value))}
                className="w-full accent-brand-500"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>Low 0.5%</span>
                <span>High 10%</span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Drift (Annual): <span className="text-white font-medium">{drift}%</span>
              </label>
              <input
                type="range"
                min={-10}
                max={20}
                step={0.5}
                value={drift}
                onChange={(e) => setDrift(parseFloat(e.target.value))}
                className="w-full accent-brand-500"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>Bearish -10%</span>
                <span>Bullish +20%</span>
              </div>
            </div>

            <button
              onClick={runSimulation}
              disabled={loading || !selectedStock}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-white font-semibold hover:from-brand-500 hover:to-brand-400 transition shadow-lg shadow-brand-500/25 disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                  Menghitung...
                </span>
              ) : (
                "🚀 Jalankan Simulasi"
              )}
            </button>

            {simCount > 0 && (
              <p className="text-xs text-slate-500 text-center">
                Simulasi ke-{simCount} · Setiap run menghasilkan jalur berbeda
              </p>
            )}
          </CardBody>
        </Card>

        {/* Chart & Results */}
        <div className="lg:col-span-2 space-y-6">
          {simResult ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-3 gap-3">
                <Card>
                  <CardBody className="p-4 text-center">
                    <div className="text-xs text-slate-400 mb-1">Harga Awal</div>
                    <div className="text-lg font-bold text-white">
                      Rp {simResult.startPrice.toLocaleString()}
                    </div>
                  </CardBody>
                </Card>
                <Card>
                  <CardBody className="p-4 text-center">
                    <div className="text-xs text-slate-400 mb-1">Harga Akhir</div>
                    <div className="text-lg font-bold text-white">
                      Rp {simResult.finalPrice.toLocaleString()}
                    </div>
                  </CardBody>
                </Card>
                <Card className={simResult.totalReturn >= 0 ? "glow-green" : "glow-red"}>
                  <CardBody className="p-4 text-center">
                    <div className="text-xs text-slate-400 mb-1">Total Return</div>
                    <div
                      className={`text-lg font-bold ${
                        simResult.totalReturn >= 0 ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {simResult.totalReturn >= 0 ? "+" : ""}
                      {simResult.totalReturn}%
                    </div>
                  </CardBody>
                </Card>
              </div>

              {/* Chart */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">
                      Proyeksi Harga {selectedStockData?.symbol}
                    </h2>
                    <Badge variant={simResult.totalReturn >= 0 ? "success" : "danger"}>
                      {days} hari
                    </Badge>
                  </div>
                </CardHeader>
                <CardBody>
                  <SimulationChart
                    data={simResult.simulation}
                    startPrice={simResult.startPrice}
                  />
                </CardBody>
              </Card>

              <Card>
                <CardBody className="p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-xl">⚠️</span>
                    <div>
                      <p className="text-sm font-medium text-yellow-400">Disclaimer</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Simulasi ini menggunakan model Monte Carlo yang bersifat probabilistik.
                        Hasil simulasi BUKAN merupakan prediksi atau rekomendasi investasi.
                        Setiap keputusan investasi adalah tanggung jawab pribadi.
                      </p>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </>
          ) : (
            <Card>
              <CardBody>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="text-6xl mb-4">🎲</div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Siap Untuk Simulasi
                  </h3>
                  <p className="text-slate-400 text-sm max-w-md">
                    Pilih saham dan atur parameter, lalu klik &quot;Jalankan Simulasi&quot; untuk
                    melihat proyeksi pergerakan harga berdasarkan model Monte Carlo.
                  </p>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
