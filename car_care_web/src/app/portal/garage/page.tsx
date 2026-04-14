"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { StatCard } from "@/components/portal/stat-card";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import {
  CalendarCheck,
  Briefcase,
  DollarSign,
  Users,
  Loader2,
} from "lucide-react";

interface Garage {
  id: string;
  name: string;
}

interface GarageDashboardStats {
  todayBookings: number;
  activeJobs: number;
  monthlyRevenue: number;
  totalCustomers: number;
  bookingsChange?: number;
  jobsChange?: number;
  revenueChange?: number;
  customersChange?: number;
}

interface BookingItem {
  id: string;
  customerName: string;
  serviceName: string;
  date: string;
  status: string;
  amount: number;
  [key: string]: unknown;
}

interface JobItem {
  id: string;
  vehicleMake: string;
  vehicleModel: string;
  serviceName: string;
  mechanicName: string;
  status: string;
  [key: string]: unknown;
}

export default function GarageDashboardPage() {
  const [garage, setGarage] = useState<Garage | null>(null);
  const [stats, setStats] = useState<GarageDashboardStats | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [activeJobs, setActiveJobs] = useState<JobItem[]>([]);
  const [isLoadingGarage, setIsLoadingGarage] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);

  // Fetch user's garage
  useEffect(() => {
    async function fetchGarage() {
      try {
        const data = await api.garages.getMyGarages();
        if (data.data.length > 0) {
          setGarage(data.data[0]);
        }
      } catch {
        // No garage found
      } finally {
        setIsLoadingGarage(false);
      }
    }
    fetchGarage();
  }, []);

  // Fetch dashboard data once garage is loaded
  useEffect(() => {
    if (!garage) return;

    async function fetchDashboard() {
      try {
        const data = await api.garages.getDashboard(garage!.id);
        setStats(data.data);
      } catch {
        setStats({
          todayBookings: 0,
          activeJobs: 0,
          monthlyRevenue: 0,
          totalCustomers: 0,
        });
      } finally {
        setIsLoadingStats(false);
      }
    }

    async function fetchBookings() {
      try {
        const data = await api.garages.getBookings(garage!.id, { limit: 5 });
        setBookings(data.data);
      } catch {
        setBookings([]);
      } finally {
        setIsLoadingBookings(false);
      }
    }

    async function fetchActiveJobs() {
      try {
        const data = await api.garages.getActiveJobs(garage!.id);
        setActiveJobs(data.data);
      } catch {
        setActiveJobs([]);
      } finally {
        setIsLoadingJobs(false);
      }
    }

    fetchDashboard();
    fetchBookings();
    fetchActiveJobs();
  }, [garage]);

  if (isLoadingGarage) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
      </div>
    );
  }

  if (!garage) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <Briefcase className="h-12 w-12 text-brown-400" />
        <h2 className="font-heading text-lg font-semibold text-brown-900">
          Huna karakana
        </h2>
        <p className="text-sm text-brown-600">
          Hakuna karakana iliyounganishwa na akaunti yako
        </p>
      </div>
    );
  }

  const bookingColumns: Column<BookingItem>[] = [
    {
      key: "customerName",
      label: "Mteja",
      render: (item) => (
        <span className="font-medium text-brown-900">{item.customerName}</span>
      ),
    },
    {
      key: "serviceName",
      label: "Huduma",
    },
    {
      key: "date",
      label: "Tarehe",
      render: (item) =>
        new Date(item.date).toLocaleDateString("sw-TZ", {
          day: "2-digit",
          month: "short",
        }),
    },
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: "amount",
      label: "Kiasi",
      render: (item) => (
        <span className="font-medium">
          TZS {(item.amount || 0).toLocaleString()}
        </span>
      ),
    },
  ];

  const jobColumns: Column<JobItem>[] = [
    {
      key: "vehicle",
      label: "Gari",
      render: (item) => (
        <span className="font-medium text-brown-900">
          {item.vehicleMake} {item.vehicleModel}
        </span>
      ),
    },
    {
      key: "serviceName",
      label: "Huduma",
    },
    {
      key: "mechanicName",
      label: "Fundi",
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
          Dashibodi ya Karakana
        </h1>
        <p className="mt-1 text-sm text-brown-600">{garage.name}</p>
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
              icon={<CalendarCheck className="h-6 w-6" />}
              value={stats.todayBookings}
              label="Bukini za Leo"
              change={stats.bookingsChange}
            />
            <StatCard
              icon={<Briefcase className="h-6 w-6" />}
              value={stats.activeJobs}
              label="Kazi Zinazoendelea"
              change={stats.jobsChange}
            />
            <StatCard
              icon={<DollarSign className="h-6 w-6" />}
              value={`TZS ${(stats.monthlyRevenue || 0).toLocaleString()}`}
              label="Mapato ya Mwezi"
              change={stats.revenueChange}
              changeLabel="mwezi uliopita"
            />
            <StatCard
              icon={<Users className="h-6 w-6" />}
              value={stats.totalCustomers}
              label="Wateja"
              change={stats.customersChange}
            />
          </>
        ) : null}
      </div>

      {/* Recent Bookings */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Bukini za Hivi Karibuni
        </h2>
        <DataTable
          columns={bookingColumns}
          data={bookings}
          isLoading={isLoadingBookings}
          emptyMessage="Hakuna bukini za hivi karibuni"
          emptyIcon={<CalendarCheck className="h-10 w-10" />}
        />
      </div>

      {/* Active Jobs */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Kazi Zinazoendelea
        </h2>
        <DataTable
          columns={jobColumns}
          data={activeJobs}
          isLoading={isLoadingJobs}
          emptyMessage="Hakuna kazi zinazoendelea"
          emptyIcon={<Briefcase className="h-10 w-10" />}
        />
      </div>
    </div>
  );
}
