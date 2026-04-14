"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { StatusBadge } from "@/components/portal/status-badge";
import { Building2, MapPin, Phone, Loader2 } from "lucide-react";

interface GarageItem {
  id: string;
  name: string;
  address: string;
  phone: string;
  isVerified: boolean;
  servicesCount: number;
  rating: number;
}

export default function GarageBranchesPage() {
  const [garages, setGarages] = useState<GarageItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchGarages() {
      try {
        const data = await api.garages.getMyGarages();
        setGarages(Array.isArray(data.data) ? data.data : []);
      } catch {
        setGarages([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchGarages();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">Matawi ya Karakana</h1>
          <p className="mt-1 text-sm text-brown-600">Karakana zako zote</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-6 shadow-card-default">
              <div className="h-5 w-32 rounded bg-offWhite" />
              <div className="mt-3 h-4 w-48 rounded bg-offWhite" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">Matawi ya Karakana</h1>
        <p className="mt-1 text-sm text-brown-600">Angalia matawi yako yote ya karakana</p>
      </div>

      {garages.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 shadow-card-default">
          <Building2 className="h-12 w-12 text-brown-400" />
          <p className="mt-3 text-sm text-brown-600">Huna karakana yoyote</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {garages.map((g) => (
            <div
              key={g.id}
              className="rounded-xl bg-white p-6 shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift"
            >
              <div className="flex items-start justify-between">
                <h3 className="font-heading text-base font-semibold text-brown-900">
                  {g.name}
                </h3>
                <StatusBadge status={g.isVerified ? "APPROVED" : "PENDING"} />
              </div>

              <div className="mt-3 space-y-2 text-sm text-brown-600">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-brown-400" />
                  {g.address}
                </div>
                {g.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-brown-400" />
                    {g.phone}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center gap-4 border-t border-offWhite pt-3 text-xs text-brown-500">
                <span>Huduma: {g.servicesCount || 0}</span>
                {g.rating > 0 && <span>Ukadiriaji: {g.rating.toFixed(1)}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
