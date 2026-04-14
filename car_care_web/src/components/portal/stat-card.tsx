"use client";

import { ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  icon: ReactNode;
  value: string | number;
  label: string;
  change?: number;
  changeLabel?: string;
}

export function StatCard({
  icon,
  value,
  label,
  change,
  changeLabel,
}: StatCardProps) {
  return (
    <div className="group rounded-xl border border-transparent bg-white p-6 shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/30 hover:shadow-hover-lift">
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gold-500/10 text-gold-500">
          {icon}
        </div>
        {change !== undefined && (
          <div
            className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
              change >= 0
                ? "bg-success/10 text-success"
                : "bg-error/10 text-error"
            }`}
          >
            {change >= 0 ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className="font-heading text-2xl font-bold text-brown-900">
          {value}
        </p>
        <p className="mt-1 text-sm text-brown-600">{label}</p>
        {changeLabel && (
          <p className="mt-0.5 text-xs text-brown-500">{changeLabel}</p>
        )}
      </div>
    </div>
  );
}
