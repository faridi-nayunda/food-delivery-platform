"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { StatCard } from "@/components/portal/stat-card";
import { BarChart } from "@/components/portal/bar-chart";
import { DollarSign, TrendingUp, Briefcase, CalendarCheck, Loader2 } from "lucide-react";

interface Garage {
  id: string;
  name: string;
}

interface RevenueStats {
  totalRevenue: number;
  monthlyRevenue: number;
  totalJobs: number;
  completedJobs: number;
  revenueChange?: number;
}

interface MonthlyData {
  name: string;
  value: number;
}

export default function GarageRevenuePage() {
  const [garage, setGarage] = useState<Garage | null>(null);
  const [stats, setStats] = useState<RevenueStats | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const garageData = await api.garages.getMyGarages();
        if (garageData.data.length === 0) {
          setIsLoading(false);
          return;
        }
        const g = garageData.data[0];
        setGarage(g);

        const analyticsData = await api.garages.getAnalytics(g.id);
        const analyticsResult = analyticsData.data as RevenueStats & { monthly?: MonthlyData[] };
        setStats(analyticsResult);
        setMonthlyData(analyticsResult.monthly || []);
      } catch {
        // Error
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
      </div>
    );
  }

  if (!garage) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <DollarSign className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna karakana iliyounganishwa</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">Mapato</h1>
        <p className="mt-1 text-sm text-brown-600">Fuatilia mapato ya karakana yako</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats ? (
          <>
            <StatCard
              icon={<DollarSign className="h-6 w-6" />}
              value={`TZS ${(stats.totalRevenue || 0).toLocaleString()}`}
              label="Mapato Yote"
            />
            <StatCard
              icon={<TrendingUp className="h-6 w-6" />}
              value={`TZS ${(stats.monthlyRevenue || 0).toLocaleString()}`}
              label="Mwezi Huu"
              change={stats.revenueChange}
              changeLabel="vs mwezi uliopita"
            />
            <StatCard
              icon={<Briefcase className="h-6 w-6" />}
              value={(stats.totalJobs || 0).toLocaleString()}
              label="Kazi Zote"
            />
            <StatCard
              icon={<CalendarCheck className="h-6 w-6" />}
              value={(stats.completedJobs || 0).toLocaleString()}
              label="Zilizokamilika"
            />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-6 shadow-card-default">
              <div className="h-12 w-12 rounded-lg bg-offWhite" />
              <div className="mt-4 h-6 w-20 rounded bg-offWhite" />
            </div>
          ))
        )}
      </div>

      {/* Monthly Revenue Chart */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Mapato ya Kila Mwezi
        </h2>
        {monthlyData.length > 0 ? (
          <BarChart data={monthlyData} valuePrefix="TZS " height={350} />
        ) : (
          <div className="flex items-center justify-center rounded-xl bg-white py-20 shadow-card-default">
            <p className="text-sm text-brown-500">Hakuna data ya mapato bado</p>
          </div>
        )}
      </div>
    </div>
  );
}
