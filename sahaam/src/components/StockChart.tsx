"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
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

export function StockChart({
  prices,
  sma20,
  sma50,
  bollingerUpper,
  bollingerLower,
  supports,
  resistances,
}: {
  prices: Price[];
  sma20?: number;
  sma50?: number;
  bollingerUpper?: number;
  bollingerLower?: number;
  supports?: number[];
  resistances?: number[];
}) {
  const chartData = prices.slice(-60).map((p) => ({
    date: new Date(p.date).toLocaleDateString("id-ID", { day: "2-digit", month: "short" }),
    close: p.close,
    high: p.high,
    low: p.low,
    open: p.open,
  }));

  const allValues = chartData.flatMap((d) => [d.close, d.high, d.low]);
  const minVal = Math.min(...allValues) * 0.98;
  const maxVal = Math.max(...allValues) * 1.02;

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="date"
            stroke="#475569"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="#475569"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            domain={[minVal, maxVal]}
            tickFormatter={(v) => `${(v / 1000).toFixed(1)}K`}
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
            formatter={(value: any) => [`Rp ${Number(value).toLocaleString()}`, ""]}
          />
          <Area
            type="monotone"
            dataKey="close"
            fill="url(#priceGradient)"
            stroke="none"
          />
          <Line
            type="monotone"
            dataKey="close"
            stroke="#6366f1"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#6366f1" }}
          />
          <Line
            type="monotone"
            dataKey="high"
            stroke="#22c55e"
            strokeWidth={1}
            strokeDasharray="3 3"
            dot={false}
            opacity={0.4}
          />
          <Line
            type="monotone"
            dataKey="low"
            stroke="#ef4444"
            strokeWidth={1}
            strokeDasharray="3 3"
            dot={false}
            opacity={0.4}
          />
          {/* Support lines */}
          {supports?.map((level, i) => (
            <ReferenceLine
              key={`s-${i}`}
              y={level}
              stroke="#22c55e"
              strokeDasharray="6 3"
              strokeOpacity={0.6}
              label={{ value: `S: ${level}`, position: "right", fill: "#22c55e", fontSize: 10 }}
            />
          ))}
          {/* Resistance lines */}
          {resistances?.map((level, i) => (
            <ReferenceLine
              key={`r-${i}`}
              y={level}
              stroke="#ef4444"
              strokeDasharray="6 3"
              strokeOpacity={0.6}
              label={{ value: `R: ${level}`, position: "right", fill: "#ef4444", fontSize: 10 }}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
