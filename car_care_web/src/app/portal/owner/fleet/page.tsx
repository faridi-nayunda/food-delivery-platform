"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { StatusBadge } from "@/components/portal/status-badge";
import { Car, Wrench, Droplets, AlertTriangle, Loader2 } from "lucide-react";

interface VehicleWithStats {
  id: string;
  make: string;
  model: string;
  year: number;
  plateNumber: string;
  mileage: number;
  fuelType: string;
  maintenanceAlerts: number;
  lastServiceDate: string;
  totalFuelSpent: number;
  healthScore: number;
}

export default function OwnerFleetPage() {
  const [vehicles, setVehicles] = useState<VehicleWithStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchFleet() {
      try {
        const data = await api.owner.getVehicles();
        const items = Array.isArray(data.data) ? data.data as VehicleWithStats[] : [];
        setVehicles(items);
      } catch {
        setVehicles([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchFleet();
  }, []);

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-success bg-success/10";
    if (score >= 50) return "text-warning bg-warning/10";
    return "text-error bg-error/10";
  };

  const getHealthLabel = (score: number) => {
    if (score >= 80) return "Nzuri";
    if (score >= 50) return "Wastani";
    return "Mbaya";
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">Msururu wa Magari</h1>
          <p className="mt-1 text-sm text-brown-600">Muhtasari wa magari yako yote</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-6 shadow-card-default">
              <div className="h-6 w-32 rounded bg-offWhite" />
              <div className="mt-4 h-4 w-24 rounded bg-offWhite" />
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="h-8 rounded bg-offWhite" />
                <div className="h-8 rounded bg-offWhite" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">Msururu wa Magari</h1>
        <p className="mt-1 text-sm text-brown-600">Muhtasari wa magari yako yote kwa pamoja</p>
      </div>

      {vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 shadow-card-default">
          <Car className="h-12 w-12 text-brown-400" />
          <p className="mt-3 text-sm text-brown-600">Hakuna magari yaliyosajiliwa</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="rounded-xl bg-white p-6 shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading text-base font-semibold text-brown-900">
                    {v.make} {v.model}
                  </h3>
                  <p className="text-xs text-brown-500">{v.year} &middot; {v.plateNumber}</p>
                </div>
                {v.healthScore !== undefined && (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getHealthColor(v.healthScore)}`}>
                    {getHealthLabel(v.healthScore)}
                  </span>
                )}
              </div>

              {/* Mileage */}
              <div className="mt-3 text-sm text-brown-600">
                <span className="font-medium text-brown-900">{v.mileage.toLocaleString()}</span> km
              </div>

              {/* Stats Grid */}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-cream p-2 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5 text-warning" />
                    <span className="text-sm font-semibold text-brown-900">
                      {v.maintenanceAlerts || 0}
                    </span>
                  </div>
                  <p className="text-xs text-brown-500">Arifa</p>
                </div>
                <div className="rounded-lg bg-cream p-2 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Droplets className="h-3.5 w-3.5 text-info" />
                    <span className="text-sm font-semibold text-brown-900">
                      {v.totalFuelSpent ? `${(v.totalFuelSpent / 1000).toFixed(0)}K` : "0"}
                    </span>
                  </div>
                  <p className="text-xs text-brown-500">Mafuta (TZS)</p>
                </div>
              </div>

              {/* Last service */}
              {v.lastServiceDate && (
                <div className="mt-3 flex items-center gap-1 text-xs text-brown-500">
                  <Wrench className="h-3 w-3" />
                  Huduma ya mwisho:{" "}
                  {new Date(v.lastServiceDate).toLocaleDateString("sw-TZ", {
                    day: "2-digit",
                    month: "short",
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
