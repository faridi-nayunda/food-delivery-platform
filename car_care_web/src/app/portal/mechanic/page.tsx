"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatCard } from "@/components/portal/stat-card";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import {
  Briefcase,
  DollarSign,
  Star,
  Clock,
} from "lucide-react";

interface MechanicStats {
  totalJobs: number;
  activeJobs: number;
  totalEarnings: number;
  averageRating: number;
  jobsChange?: number;
  earningsChange?: number;
}

interface JobItem {
  id: string;
  serviceName: string;
  customerName: string;
  status: string;
  scheduledDate: string;
  amount: number;
  [key: string]: unknown;
}

export default function MechanicDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<MechanicStats | null>(null);
  const [recentJobs, setRecentJobs] = useState<JobItem[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const { data } = await api.mechanic.getDashboard();
        setStats(data as MechanicStats);
      } catch {
        setStats({ totalJobs: 0, activeJobs: 0, totalEarnings: 0, averageRating: 0 });
      } finally {
        setIsLoadingStats(false);
      }
    }

    async function fetchRecentJobs() {
      try {
        const { data } = await api.mechanic.getServiceRequests({ limit: 10 });
        setRecentJobs(Array.isArray(data) ? (data as JobItem[]) : []);
      } catch {
        setRecentJobs([]);
      } finally {
        setIsLoadingJobs(false);
      }
    }

    fetchDashboard();
    fetchRecentJobs();
  }, []);

  const jobColumns: Column<JobItem>[] = [
    {
      key: "serviceName",
      label: "Huduma",
      render: (item) => <span className="font-medium text-brown-900">{item.serviceName}</span>,
    },
    {
      key: "customerName",
      label: "Mteja",
      render: (item) => <span>{item.customerName || "-"}</span>,
    },
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: "scheduledDate",
      label: "Tarehe",
      sortable: true,
      render: (item) =>
        item.scheduledDate
          ? new Date(item.scheduledDate).toLocaleDateString("sw-TZ", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
    },
    {
      key: "amount",
      label: "Kiasi",
      render: (item) => (
        <span className="text-brown-700">
          TZS {(item.amount || 0).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Karibu, {user?.name || "Fundi"}
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Muhtasari wa kazi na mapato yako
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
              icon={<Briefcase className="h-6 w-6" />}
              value={stats.totalJobs.toLocaleString()}
              label="Kazi Zote"
              change={stats.jobsChange}
              changeLabel="mwezi huu"
            />
            <StatCard
              icon={<Clock className="h-6 w-6" />}
              value={stats.activeJobs.toLocaleString()}
              label="Kazi Hai"
            />
            <StatCard
              icon={<DollarSign className="h-6 w-6" />}
              value={`TZS ${(stats.totalEarnings || 0).toLocaleString()}`}
              label="Mapato"
              change={stats.earningsChange}
              changeLabel="mwezi huu"
            />
            <StatCard
              icon={<Star className="h-6 w-6" />}
              value={stats.averageRating?.toFixed(1) || "0.0"}
              label="Ukadiriaji"
            />
          </>
        ) : null}
      </div>

      {/* Recent Jobs */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Kazi za Hivi Karibuni
        </h2>
        <DataTable
          columns={jobColumns}
          data={recentJobs}
          isLoading={isLoadingJobs}
          emptyMessage="Hakuna kazi bado"
          emptyIcon={<Briefcase className="h-10 w-10" />}
        />
      </div>
    </div>
  );
}
