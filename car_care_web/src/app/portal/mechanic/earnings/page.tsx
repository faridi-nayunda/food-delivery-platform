"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { StatCard } from "@/components/portal/stat-card";
import { BarChart } from "@/components/portal/bar-chart";
import { DollarSign, TrendingUp, Briefcase, CalendarCheck } from "lucide-react";

interface EarningsStats {
  totalEarnings: number;
  monthlyEarnings: number;
  completedJobs: number;
  pendingPayments: number;
  earningsChange?: number;
}

interface MonthlyData {
  name: string;
  value: number;
}

export default function MechanicEarningsPage() {
  const [stats, setStats] = useState<EarningsStats | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingChart, setIsLoadingChart] = useState(true);

  useEffect(() => {
    async function fetchEarnings() {
      try {
        const { data } = await api.mechanic.getDashboard();
        setStats(data as EarningsStats);
      } catch {
        setStats({ totalEarnings: 0, monthlyEarnings: 0, completedJobs: 0, pendingPayments: 0 });
      } finally {
        setIsLoadingStats(false);
      }
    }

    async function fetchMonthly() {
      try {
        const { data } = await api.mechanic.getDashboard();
        const dashboard = data as Record<string, unknown>;
        const monthly = (dashboard.monthlyData || []) as MonthlyData[];
        setMonthlyData(Array.isArray(monthly) ? monthly : []);
      } catch {
        setMonthlyData([]);
      } finally {
        setIsLoadingChart(false);
      }
    }

    fetchEarnings();
    fetchMonthly();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Mapato Yangu
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Fuatilia mapato na malipo yako
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoadingStats ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-6 shadow-card-default">
              <div className="h-12 w-12 rounded-lg bg-offWhite" />
              <div className="mt-4 h-6 w-20 rounded bg-offWhite" />
              <div className="mt-2 h-4 w-28 rounded bg-offWhite" />
            </div>
          ))
        ) : stats ? (
          <>
            <StatCard
              icon={<DollarSign className="h-6 w-6" />}
              value={`TZS ${(stats.totalEarnings || 0).toLocaleString()}`}
              label="Mapato Yote"
            />
            <StatCard
              icon={<TrendingUp className="h-6 w-6" />}
              value={`TZS ${(stats.monthlyEarnings || 0).toLocaleString()}`}
              label="Mwezi Huu"
              change={stats.earningsChange}
              changeLabel="vs mwezi uliopita"
            />
            <StatCard
              icon={<Briefcase className="h-6 w-6" />}
              value={stats.completedJobs.toLocaleString()}
              label="Kazi Zilizokamilika"
            />
            <StatCard
              icon={<CalendarCheck className="h-6 w-6" />}
              value={`TZS ${(stats.pendingPayments || 0).toLocaleString()}`}
              label="Malipo Yanayosubiri"
            />
          </>
        ) : null}
      </div>

      {/* Monthly Earnings Chart */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Mapato ya Kila Mwezi
        </h2>
        {isLoadingChart ? (
          <div className="animate-pulse rounded-xl bg-white p-6 shadow-card-default">
            <div className="h-[300px] rounded bg-offWhite" />
          </div>
        ) : (
          <BarChart
            data={monthlyData}
            valuePrefix="TZS "
            height={350}
          />
        )}
      </div>
    </div>
  );
}
