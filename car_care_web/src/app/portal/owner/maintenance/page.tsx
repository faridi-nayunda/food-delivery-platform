"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Button } from "@/components/ui/button";
import { Wrench, CheckCircle, Loader2 } from "lucide-react";

interface VehicleItem {
  id: string;
  make: string;
  model: string;
  plateNumber: string;
}

interface ScheduleItem {
  id: string;
  serviceName: string;
  intervalKm: number;
  intervalMonths: number;
  lastCompletedAt: string;
  nextDueAt: string;
  status: string;
  [key: string]: unknown;
}

interface AlertItem {
  id: string;
  message: string;
  severity: string;
  type: string;
  [key: string]: unknown;
}

export default function OwnerMaintenancePage() {
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string>("");
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingSchedules, setIsLoadingSchedules] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchVehicles() {
      try {
        const data = await api.owner.getVehicles();
        const items = Array.isArray(data.data) ? data.data as VehicleItem[] : [];
        setVehicles(items);
        if (items.length > 0) setSelectedVehicle(items[0].id);
      } catch {
        setVehicles([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchVehicles();
  }, []);

  const fetchSchedules = useCallback(async () => {
    if (!selectedVehicle) return;
    setIsLoadingSchedules(true);
    try {
      const [schedData, alertData] = await Promise.all([
        api.owner.getMaintenanceSchedules(selectedVehicle),
        api.owner.getMaintenanceAlerts(selectedVehicle),
      ]);
      setSchedules(Array.isArray(schedData.data) ? schedData.data as ScheduleItem[] : []);
      setAlerts(Array.isArray(alertData.data) ? alertData.data as AlertItem[] : []);
    } catch {
      setSchedules([]);
      setAlerts([]);
    } finally {
      setIsLoadingSchedules(false);
    }
  }, [selectedVehicle]);

  useEffect(() => { fetchSchedules(); }, [fetchSchedules]);

  const handleComplete = async (scheduleId: string) => {
    setCompletingId(scheduleId);
    try {
      await api.owner.completeMaintenance(scheduleId);
      fetchSchedules();
    } catch {
      // Error
    } finally {
      setCompletingId(null);
    }
  };

  const scheduleColumns: Column<ScheduleItem>[] = [
    {
      key: "serviceName",
      label: "Huduma",
      render: (item) => <span className="font-medium text-brown-900">{item.serviceName}</span>,
    },
    {
      key: "intervalKm",
      label: "Kila (km)",
      render: (item) => <span>{item.intervalKm?.toLocaleString() || "-"} km</span>,
    },
    {
      key: "intervalMonths",
      label: "Kila (miezi)",
      render: (item) => <span>{item.intervalMonths || "-"} miezi</span>,
    },
    {
      key: "lastCompletedAt",
      label: "Mwisho",
      render: (item) =>
        item.lastCompletedAt
          ? new Date(item.lastCompletedAt).toLocaleDateString("sw-TZ", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "Haijawahi",
    },
    {
      key: "nextDueAt",
      label: "Inayofuata",
      render: (item) => {
        if (!item.nextDueAt) return "-";
        const due = new Date(item.nextDueAt);
        const isOverdue = due < new Date();
        return (
          <span className={isOverdue ? "font-medium text-error" : "text-brown-700"}>
            {due.toLocaleDateString("sw-TZ", { day: "2-digit", month: "short", year: "numeric" })}
          </span>
        );
      },
    },
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: "actions",
      label: "Vitendo",
      render: (item) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => handleComplete(item.id)}
          disabled={completingId === item.id}
        >
          {completingId === item.id ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCircle className="h-3.5 w-3.5" />
          )}
          Kamilisha
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">Matengenezo</h1>
        <p className="mt-1 text-sm text-brown-600">Fuatilia ratiba ya matengenezo ya magari yako</p>
      </div>

      {/* Vehicle Selector */}
      {vehicles.length > 0 && (
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-brown-700">Gari:</label>
          <select
            value={selectedVehicle}
            onChange={(e) => setSelectedVehicle(e.target.value)}
            className="rounded-lg border border-offWhite bg-cream px-4 py-2 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.make} {v.model} — {v.plateNumber}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${
                alert.severity === "HIGH"
                  ? "bg-error/10 text-error"
                  : alert.severity === "MEDIUM"
                    ? "bg-warning/10 text-warning"
                    : "bg-info/10 text-info"
              }`}
            >
              <Wrench className="h-4 w-4 flex-shrink-0" />
              {alert.message}
            </div>
          ))}
        </div>
      )}

      {/* Schedule Table */}
      <DataTable
        columns={scheduleColumns}
        data={schedules}
        isLoading={isLoading || isLoadingSchedules}
        emptyMessage="Hakuna ratiba ya matengenezo"
        emptyIcon={<Wrench className="h-10 w-10" />}
      />
    </div>
  );
}
