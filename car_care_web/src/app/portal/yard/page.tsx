"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { StatCard } from "@/components/portal/stat-card";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import {
  Package,
  Car,
  DollarSign,
  MessageSquare,
  CheckCircle,
  Loader2,
} from "lucide-react";

interface Yard {
  id: string;
  name: string;
}

interface YardDashboardStats {
  totalVehicles: number;
  availableVehicles: number;
  soldVehicles: number;
  newInquiries: number;
  monthlyRevenue?: number;
  vehiclesChange?: number;
  availableChange?: number;
  soldChange?: number;
  inquiriesChange?: number;
}

interface InquiryItem {
  id: string;
  buyerName: string;
  buyerPhone: string;
  vehicleInterest: string;
  message: string;
  status: string;
  createdAt: string;
  [key: string]: unknown;
}

export default function YardDashboardPage() {
  const [yard, setYard] = useState<Yard | null>(null);
  const [stats, setStats] = useState<YardDashboardStats | null>(null);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [isLoadingYard, setIsLoadingYard] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingInquiries, setIsLoadingInquiries] = useState(true);

  // Fetch yard
  useEffect(() => {
    async function fetchYard() {
      try {
        const res = await api.yards.getMyYards();
        if (res.data.length > 0) {
          setYard(res.data[0]);
        }
      } catch {
        // No yard
      } finally {
        setIsLoadingYard(false);
      }
    }
    fetchYard();
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    if (!yard) return;

    async function fetchDashboard() {
      try {
        const res = await api.yards.getDashboard(yard!.id);
        setStats(res.data as YardDashboardStats);
      } catch {
        setStats({
          totalVehicles: 0,
          availableVehicles: 0,
          soldVehicles: 0,
          newInquiries: 0,
        });
      } finally {
        setIsLoadingStats(false);
      }
    }

    async function fetchInquiries() {
      try {
        const res = await api.yards.getInquiries(yard!.id, { limit: 5, status: "NEW" });
        setInquiries(res.data as InquiryItem[]);
      } catch {
        setInquiries([]);
      } finally {
        setIsLoadingInquiries(false);
      }
    }

    fetchDashboard();
    fetchInquiries();
  }, [yard]);

  if (isLoadingYard) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
      </div>
    );
  }

  if (!yard) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <Package className="h-12 w-12 text-brown-400" />
        <h2 className="font-heading text-lg font-semibold text-brown-900">
          Huna yard
        </h2>
        <p className="text-sm text-brown-600">
          Hakuna yard iliyounganishwa na akaunti yako
        </p>
      </div>
    );
  }

  const inquiryColumns: Column<InquiryItem>[] = [
    {
      key: "buyerName",
      label: "Mnunuzi",
      render: (item) => (
        <div>
          <p className="font-medium text-brown-900">{item.buyerName}</p>
          <p className="text-xs text-brown-500">{item.buyerPhone}</p>
        </div>
      ),
    },
    {
      key: "vehicleInterest",
      label: "Gari",
    },
    {
      key: "message",
      label: "Ujumbe",
      render: (item) => (
        <span className="line-clamp-1 max-w-[200px] text-brown-700">
          {item.message || "-"}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Tarehe",
      render: (item) =>
        new Date(item.createdAt).toLocaleDateString("sw-TZ", {
          day: "2-digit",
          month: "short",
        }),
    },
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Dashibodi ya Yard
        </h1>
        <p className="mt-1 text-sm text-brown-600">{yard.name}</p>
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
              icon={<Car className="h-6 w-6" />}
              value={stats.totalVehicles}
              label="Magari Yote"
              change={stats.vehiclesChange}
            />
            <StatCard
              icon={<CheckCircle className="h-6 w-6" />}
              value={stats.availableVehicles}
              label="Yanapatikana"
              change={stats.availableChange}
            />
            <StatCard
              icon={<DollarSign className="h-6 w-6" />}
              value={stats.soldVehicles}
              label="Yameuzwa"
              change={stats.soldChange}
              changeLabel="mwezi huu"
            />
            <StatCard
              icon={<MessageSquare className="h-6 w-6" />}
              value={stats.newInquiries}
              label="Maombi Mapya"
              change={stats.inquiriesChange}
            />
          </>
        ) : null}
      </div>

      {/* Monthly Revenue */}
      {stats?.monthlyRevenue !== undefined && (
        <div className="rounded-xl bg-white p-6 shadow-card-default">
          <h3 className="text-sm font-medium text-brown-600">
            Mapato ya Mwezi
          </h3>
          <p className="mt-2 font-heading text-3xl font-bold text-brown-900">
            TZS {(stats.monthlyRevenue || 0).toLocaleString()}
          </p>
        </div>
      )}

      {/* Recent Inquiries */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Maombi Mapya
        </h2>
        <DataTable
          columns={inquiryColumns}
          data={inquiries}
          isLoading={isLoadingInquiries}
          emptyMessage="Hakuna maombi mapya"
          emptyIcon={<MessageSquare className="h-10 w-10" />}
        />
      </div>
    </div>
  );
}
