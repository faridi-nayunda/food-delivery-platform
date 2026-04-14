"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { StatusBadge } from "@/components/portal/status-badge";
import { History, Loader2, Wrench, Calendar, DollarSign } from "lucide-react";

interface VehicleItem {
  id: string;
  make: string;
  model: string;
  plateNumber: string;
}

interface ServiceHistoryItem {
  id: string;
  serviceName: string;
  garageName: string;
  mechanicName: string;
  status: string;
  completedAt: string;
  amount: number;
  notes: string;
}

export default function OwnerServiceHistoryPage() {
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [history, setHistory] = useState<ServiceHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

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

  const fetchHistory = useCallback(async () => {
    if (!selectedVehicle) return;
    setIsLoadingHistory(true);
    try {
      const data = await api.owner.getServiceHistory(selectedVehicle);
      setHistory(Array.isArray(data.data) ? data.data as ServiceHistoryItem[] : []);
    } catch {
      setHistory([]);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [selectedVehicle]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">Historia ya Huduma</h1>
        <p className="mt-1 text-sm text-brown-600">Angalia historia ya huduma za magari yako</p>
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
              <option key={v.id} value={v.id}>{v.make} {v.model} — {v.plateNumber}</option>
            ))}
          </select>
        </div>
      )}

      {/* Timeline */}
      {isLoadingHistory ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-6 shadow-card-default">
              <div className="h-5 w-40 rounded bg-offWhite" />
              <div className="mt-3 h-4 w-60 rounded bg-offWhite" />
            </div>
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 shadow-card-default">
          <History className="h-12 w-12 text-brown-400" />
          <p className="mt-3 text-sm text-brown-600">Hakuna historia ya huduma</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-white p-6 shadow-card-default transition-all hover:shadow-hover-lift"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gold-500/10">
                    <Wrench className="h-5 w-5 text-gold-500" />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-semibold text-brown-900">
                      {item.serviceName}
                    </h3>
                    <p className="mt-0.5 text-sm text-brown-600">{item.garageName}</p>
                    {item.mechanicName && (
                      <p className="text-xs text-brown-500">Fundi: {item.mechanicName}</p>
                    )}
                    {item.notes && (
                      <p className="mt-2 text-sm text-brown-600">{item.notes}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={item.status} />
                  <div className="flex items-center gap-1 text-xs text-brown-500">
                    <Calendar className="h-3 w-3" />
                    {new Date(item.completedAt).toLocaleDateString("sw-TZ", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium text-brown-700">
                    <DollarSign className="h-3.5 w-3.5 text-gold-500" />
                    TZS {item.amount.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
