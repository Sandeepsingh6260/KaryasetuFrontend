import React from "react";

interface TableCardProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function TableCard({ title, subtitle, action, children, className = "" }: TableCardProps) {
  return (
    <div className={`rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/80 px-6 py-4 bg-muted/20">
          <div>
            {title && <h3 className="font-display text-base font-bold text-foreground">{title}</h3>}
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}
