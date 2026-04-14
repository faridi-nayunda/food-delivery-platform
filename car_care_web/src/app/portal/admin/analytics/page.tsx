"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { StatCard } from "@/components/portal/stat-card";
import { BarChart } from "@/components/portal/bar-chart";
import {
  Users,
  Warehouse,
  DollarSign,
  TrendingUp,
} from "lucide-react";

interface AnalyticsData {
  totalUsers: number;
  totalGarages: number;
  totalRevenue: number;
  totalBookings: number;
  usersChange?: number;
  garagesChange?: number;
  revenueChange?: number;
  bookingsChange?: number;
}

interface RevenueData {
  name: string;
  value: number;
}

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<AnalyticsData | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingRevenue, setIsLoadingRevenue] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await api.admin.getDashboard();
        setStats(data.data as AnalyticsData);
      } catch {
        setStats({ totalUsers: 0, totalGarages: 0, totalRevenue: 0, totalBookings: 0 });
      } finally {
        setIsLoadingStats(false);
      }
    }

    async function fetchRevenue() {
      try {
        const data = await api.admin.getRevenue();
        setRevenueData(data.data as RevenueData[]);
      } catch {
        setRevenueData([]);
      } finally {
        setIsLoadingRevenue(false);
      }
    }

    fetchStats();
    fetchRevenue();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Takwimu na Uchambuzi
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Muhtasari wa takwimu za mfumo mzima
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
              icon={<Users className="h-6 w-6" />}
              value={stats.totalUsers.toLocaleString()}
              label="Watumiaji Wote"
              change={stats.usersChange}
              changeLabel="mwezi huu"
            />
            <StatCard
              icon={<Warehouse className="h-6 w-6" />}
              value={stats.totalGarages.toLocaleString()}
              label="Karakana"
              change={stats.garagesChange}
              changeLabel="mwezi huu"
            />
            <StatCard
              icon={<TrendingUp className="h-6 w-6" />}
              value={stats.totalBookings.toLocaleString()}
              label="Bukini"
              change={stats.bookingsChange}
              changeLabel="mwezi huu"
            />
            <StatCard
              icon={<DollarSign className="h-6 w-6" />}
              value={`TZS ${(stats.totalRevenue || 0).toLocaleString()}`}
              label="Mapato"
              change={stats.revenueChange}
              changeLabel="mwezi huu"
            />
          </>
        ) : null}
      </div>

      {/* Revenue Chart */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Mapato ya Kila Mwezi
        </h2>
        {isLoadingRevenue ? (
          <div className="animate-pulse rounded-xl bg-white p-6 shadow-card-default">
            <div className="h-[300px] rounded bg-offWhite" />
          </div>
        ) : (
          <BarChart
            data={revenueData}
            valuePrefix="TZS "
            height={350}
          />
        )}
      </div>
    </div>
  );
}
