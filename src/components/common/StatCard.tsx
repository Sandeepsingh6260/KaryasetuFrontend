import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  iconBgColor?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  onClick?: () => void;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconBgColor = "bg-primary/10 text-primary",
  trend,
  onClick,
}: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-border/80 bg-card p-5 shadow-xs transition-all duration-200 ${
        onClick ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground tracking-wide uppercase">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="font-display text-2xl font-bold tracking-tight text-foreground">{value}</h3>
            {trend && (
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.5 rounded-md ${
                  trend.isPositive
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                }`}
              >
                {trend.isPositive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                {trend.value}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className={`flex size-11 items-center justify-center rounded-xl ${iconBgColor} shadow-inner`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
