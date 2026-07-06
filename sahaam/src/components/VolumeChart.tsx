"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from "recharts";

interface Price {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export function VolumeChart({ prices }: { prices: Price[] }) {
  const recent = prices.slice(-60);
  const avgVolume =
    recent.reduce((sum, p) => sum + p.volume, 0) / recent.length;

  const chartData = recent.map((p, i) => ({
    date: new Date(p.date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
    }),
    volume: p.volume,
    isUp: i > 0 ? p.close >= recent[i - 1].close : true,
    isHigh: p.volume > avgVolume * 1.5,
  }));

  return (
    <div>
      <div className="flex items-center gap-4 mb-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-green-500/60" /> Volume Naik
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-500/60" /> Volume Turun
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-8 h-0 border border-dashed border-yellow-500" /> Rata-rata
        </span>
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="date"
              stroke="#475569"
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#475569"
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}M`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: "12px",
                color: "#e2e8f0",
                fontSize: "12px",
              }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any) => [
                `${(Number(value) / 1_000_000).toFixed(2)}M`,
                "Volume",
              ]}
            />
            <ReferenceLine
              y={avgVolume}
              stroke="#eab308"
              strokeDasharray="6 3"
              strokeOpacity={0.7}
            />
            <Bar dataKey="volume" radius={[2, 2, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.isUp ? "rgba(34,197,94,0.6)" : "rgba(239,68,68,0.6)"}
                  stroke={entry.isHigh ? "#eab308" : "transparent"}
                  strokeWidth={entry.isHigh ? 1 : 0}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
