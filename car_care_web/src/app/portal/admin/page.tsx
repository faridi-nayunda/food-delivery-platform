"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { StatCard } from "@/components/portal/stat-card";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import {
  Users,
  Warehouse,
  CalendarCheck,
  DollarSign,
} from "lucide-react";

interface AdminStats {
  totalUsers: number;
  totalGarages: number;
  totalBookings: number;
  totalRevenue: number;
  usersChange?: number;
  garagesChange?: number;
  bookingsChange?: number;
  revenueChange?: number;
}

interface UserItem {
  id: string;
  name: string | null;
  phone: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
  [key: string]: unknown;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentUsers, setRecentUsers] = useState<UserItem[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await api.admin.getDashboard();
        setStats(data.data as AdminStats);
      } catch {
        // Fallback empty stats
        setStats({
          totalUsers: 0,
          totalGarages: 0,
          totalBookings: 0,
          totalRevenue: 0,
        });
      } finally {
        setIsLoadingStats(false);
      }
    }

    async function fetchRecentUsers() {
      try {
        const data = await api.admin.getUsers({ limit: 10 });
        setRecentUsers(data.data || []);
      } catch {
        setRecentUsers([]);
      } finally {
        setIsLoadingUsers(false);
      }
    }

    fetchStats();
    fetchRecentUsers();
  }, []);

  const userColumns: Column<UserItem>[] = [
    {
      key: "name",
      label: "Jina",
      sortable: true,
      render: (item) => (
        <span className="font-medium">{item.name || "-"}</span>
      ),
    },
    {
      key: "phone",
      label: "Simu",
    },
    {
      key: "role",
      label: "Jukumu",
      render: (item) => <StatusBadge status={item.role} />,
    },
    {
      key: "isVerified",
      label: "Imethibitishwa",
      render: (item) => (
        <StatusBadge status={String(item.isVerified)} />
      ),
    },
    {
      key: "createdAt",
      label: "Tarehe",
      sortable: true,
      render: (item) =>
        new Date(item.createdAt).toLocaleDateString("sw-TZ", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Dashibodi ya Msimamizi
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Muhtasari wa jumla wa mfumo
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoadingStats ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl bg-white p-6 shadow-card-default"
            >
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
              label="Watumiaji"
              change={stats.usersChange}
              changeLabel="wiki hii"
            />
            <StatCard
              icon={<Warehouse className="h-6 w-6" />}
              value={stats.totalGarages.toLocaleString()}
              label="Karakana"
              change={stats.garagesChange}
              changeLabel="wiki hii"
            />
            <StatCard
              icon={<CalendarCheck className="h-6 w-6" />}
              value={stats.totalBookings.toLocaleString()}
              label="Bukini"
              change={stats.bookingsChange}
              changeLabel="wiki hii"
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

      {/* Recent Users Table */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Watumiaji wa Hivi Karibuni
        </h2>
        <DataTable
          columns={userColumns}
          data={recentUsers}
          isLoading={isLoadingUsers}
          emptyMessage="Hakuna watumiaji bado"
          emptyIcon={<Users className="h-10 w-10" />}
        />
      </div>
    </div>
  );
}
