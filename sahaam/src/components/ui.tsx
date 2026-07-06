"use client";

import clsx from "clsx";

export function Card({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        "bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("px-6 py-4 border-b border-slate-700/50", className)}>
      {children}
    </div>
  );
}

export function CardBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={clsx("p-6", className)}>{children}</div>;
}

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "danger" | "warning" | "info";
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold",
        {
          "bg-slate-700 text-slate-300": variant === "default",
          "bg-green-500/10 text-green-400 border border-green-500/20": variant === "success",
          "bg-red-500/10 text-red-400 border border-red-500/20": variant === "danger",
          "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20": variant === "warning",
          "bg-blue-500/10 text-blue-400 border border-blue-500/20": variant === "info",
        },
        className
      )}
    >
      {children}
    </span>
  );
}

export function SignalBadge({ signal }: { signal: string }) {
  const config: Record<string, { label: string; variant: "success" | "danger" | "warning" | "info" | "default" }> = {
    STRONG_BUY: { label: "🟢 Strong Buy", variant: "success" },
    BUY: { label: "🟩 Buy", variant: "success" },
    NEUTRAL: { label: "🟡 Neutral", variant: "warning" },
    SELL: { label: "🟥 Sell", variant: "danger" },
    STRONG_SELL: { label: "🔴 Strong Sell", variant: "danger" },
  };
  const c = config[signal] || { label: signal, variant: "default" as const };
  return <Badge variant={c.variant}>{c.label}</Badge>;
}

export function ScoreGauge({
  score,
  label,
  size = "md",
}: {
  score: number;
  label: string;
  size?: "sm" | "md" | "lg";
}) {
  const normalized = Math.max(-100, Math.min(100, score));
  const percentage = ((normalized + 100) / 200) * 100;
  const color =
    normalized >= 50
      ? "text-green-400"
      : normalized >= 20
      ? "text-green-300"
      : normalized >= -20
      ? "text-yellow-400"
      : normalized >= -50
      ? "text-red-300"
      : "text-red-400";

  const barColor =
    normalized >= 50
      ? "bg-green-500"
      : normalized >= 20
      ? "bg-green-400"
      : normalized >= -20
      ? "bg-yellow-500"
      : normalized >= -50
      ? "bg-red-400"
      : "bg-red-500";

  const sizeClass = size === "sm" ? "text-lg" : size === "lg" ? "text-4xl" : "text-2xl";

  return (
    <div className="text-center">
      <div className={clsx(sizeClass, "font-bold", color)}>{normalized}</div>
      <div className="text-xs text-slate-400 mt-1 mb-2">{label}</div>
      <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={clsx("h-full rounded-full transition-all duration-500", barColor)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function PriceChange({
  change,
  changePercent,
}: {
  change: number;
  changePercent: number;
}) {
  const isPositive = change >= 0;
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 text-sm font-medium",
        isPositive ? "text-green-400" : "text-red-400"
      )}
    >
      {isPositive ? "▲" : "▼"} {Math.abs(change).toLocaleString()} (
      {isPositive ? "+" : ""}
      {changePercent.toFixed(2)}%)
    </span>
  );
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-2 border-slate-700" />
        <div className="absolute top-0 left-0 w-12 h-12 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-4 text-slate-500">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-slate-400 text-sm max-w-md mb-6">{description}</p>
      {action}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="skeleton h-32 rounded-2xl" />
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="skeleton w-12 h-6 rounded" />
      <div className="skeleton flex-1 h-4 rounded" />
      <div className="skeleton w-20 h-6 rounded" />
    </div>
  );
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + "B";
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toLocaleString();
}
