"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { StatCard } from "@/components/portal/stat-card";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import {
  Car,
  AlertTriangle,
  CalendarCheck,
  Wrench,
} from "lucide-react";

interface OwnerDashboard {
  vehicleCount: number;
  upcomingBookings: number;
  activeAlerts: number;
  maintenanceDue: number;
}

interface AlertItem {
  id: string;
  vehicleName: string;
  type: string;
  message: string;
  severity: string;
  dueDate: string;
  [key: string]: unknown;
}

interface BookingItem {
  id: string;
  garageName: string;
  serviceName: string;
  status: string;
  scheduledDate: string;
  [key: string]: unknown;
}

export default function OwnerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<OwnerDashboard | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(true);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const me = await api.auth.getMe();
        const vehicleCount = (me.data as Record<string, unknown>).vehicles
          ? ((me.data as Record<string, unknown>).vehicles as unknown[]).length
          : 0;

        let alerts: AlertItem[] = [];
        try {
          const alertData = await api.owner.getMaintenanceAlerts();
          alerts = Array.isArray(alertData.data) ? alertData.data as AlertItem[] : [];
        } catch { /* no alerts */ }

        let bookings: BookingItem[] = [];
        try {
          const bookingData = await api.owner.getBookings({
            status: "UPCOMING",
            limit: 5,
          });
          bookings = Array.isArray(bookingData.data) ? bookingData.data as BookingItem[] : [];
        } catch { /* no bookings */ }

        setStats({
          vehicleCount,
          upcomingBookings: bookings.length,
          activeAlerts: alerts.filter((a) => a.severity === "HIGH").length,
          maintenanceDue: alerts.length,
        });
        setAlerts(alerts.slice(0, 5));
        setBookings(bookings);
      } catch {
        setStats({ vehicleCount: 0, upcomingBookings: 0, activeAlerts: 0, maintenanceDue: 0 });
      } finally {
        setIsLoadingStats(false);
        setIsLoadingAlerts(false);
        setIsLoadingBookings(false);
      }
    }
    fetchData();
  }, []);

  const alertColumns: Column<AlertItem>[] = [
    {
      key: "vehicleName",
      label: "Gari",
      render: (item) => <span className="font-medium text-brown-900">{item.vehicleName}</span>,
    },
    {
      key: "message",
      label: "Arifa",
      render: (item) => <span className="text-brown-700">{item.message}</span>,
    },
    {
      key: "severity",
      label: "Kiwango",
      render: (item) => (
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            item.severity === "HIGH"
              ? "bg-error/10 text-error"
              : item.severity === "MEDIUM"
                ? "bg-warning/10 text-warning"
                : "bg-info/10 text-info"
          }`}
        >
          {item.severity === "HIGH" ? "Juu" : item.severity === "MEDIUM" ? "Kati" : "Chini"}
        </span>
      ),
    },
    {
      key: "dueDate",
      label: "Tarehe",
      render: (item) =>
        item.dueDate
          ? new Date(item.dueDate).toLocaleDateString("sw-TZ", {
              day: "2-digit",
              month: "short",
            })
          : "-",
    },
  ];

  const bookingColumns: Column<BookingItem>[] = [
    {
      key: "garageName",
      label: "Karakana",
      render: (item) => <span className="font-medium text-brown-900">{item.garageName}</span>,
    },
    {
      key: "serviceName",
      label: "Huduma",
    },
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: "scheduledDate",
      label: "Tarehe",
      render: (item) =>
        new Date(item.scheduledDate).toLocaleDateString("sw-TZ", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Karibu, {user?.name || "Mmiliki"}
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Muhtasari wa magari na huduma zako
        </p>
      </div>

      {/* Stats */}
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
            <StatCard icon={<Car className="h-6 w-6" />} value={stats.vehicleCount.toString()} label="Magari Yangu" />
            <StatCard icon={<CalendarCheck className="h-6 w-6" />} value={stats.upcomingBookings.toString()} label="Bukini Zijazo" />
            <StatCard icon={<AlertTriangle className="h-6 w-6" />} value={stats.activeAlerts.toString()} label="Tahadhari za Juu" />
            <StatCard icon={<Wrench className="h-6 w-6" />} value={stats.maintenanceDue.toString()} label="Matengenezo" />
          </>
        ) : null}
      </div>

      {/* Alerts */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Arifa za Matengenezo
        </h2>
        <DataTable
          columns={alertColumns}
          data={alerts}
          isLoading={isLoadingAlerts}
          emptyMessage="Hakuna arifa"
          emptyIcon={<AlertTriangle className="h-10 w-10" />}
        />
      </div>

      {/* Upcoming Bookings */}
      <div>
        <h2 className="mb-4 font-heading text-lg font-semibold text-brown-900">
          Bukini Zijazo
        </h2>
        <DataTable
          columns={bookingColumns}
          data={bookings}
          isLoading={isLoadingBookings}
          emptyMessage="Hakuna bukini zijazo"
          emptyIcon={<CalendarCheck className="h-10 w-10" />}
        />
      </div>
    </div>
  );
}
