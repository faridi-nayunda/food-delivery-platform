"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { WeeklyCalendar } from "@/components/portal/weekly-calendar";
import { Button } from "@/components/ui/button";
import { CalendarDays, Loader2 } from "lucide-react";

interface ScheduleSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  label?: string;
  status?: "available" | "booked" | "unavailable";
}

interface MechanicProfile {
  id: string;
  isAvailable: boolean;
}

export default function MechanicSchedulePage() {
  const { user } = useAuth();
  const [mechanic, setMechanic] = useState<MechanicProfile | null>(null);
  const [slots, setSlots] = useState<ScheduleSlot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isToggling, setIsToggling] = useState(false);

  useEffect(() => {
    async function fetchMechanic() {
      try {
        const { data } = await api.mechanic.getProfile();
        setMechanic(data as MechanicProfile);
      } catch {
        // No mechanic profile
      }
    }
    fetchMechanic();
  }, []);

  const fetchSchedule = useCallback(async () => {
    if (!mechanic) return;
    setIsLoading(true);
    try {
      const { data } = await api.mechanic.getProfile();
      const profile = data as Record<string, unknown>;
      const schedule = (profile.schedule || []) as ScheduleSlot[];
      setSlots(Array.isArray(schedule) ? schedule : []);
    } catch {
      setSlots([]);
    } finally {
      setIsLoading(false);
    }
  }, [mechanic]);

  useEffect(() => {
    if (mechanic) fetchSchedule();
  }, [mechanic, fetchSchedule]);

  const toggleAvailability = async () => {
    if (!mechanic) return;
    setIsToggling(true);
    try {
      const { data } = await api.mechanic.toggleAvailability();
      const updated = data as MechanicProfile;
      setMechanic({ ...mechanic, isAvailable: updated.isAvailable ?? !mechanic.isAvailable });
    } catch {
      // Error
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">
            Ratiba Yangu
          </h1>
          <p className="mt-1 text-sm text-brown-600">
            Simamia ratiba na upatikanaji wako
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-brown-600">Hali:</span>
          <Button
            onClick={toggleAvailability}
            disabled={isToggling || !mechanic}
            variant={mechanic?.isAvailable ? "primary" : "ghost"}
            size="sm"
          >
            {isToggling ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            {mechanic?.isAvailable ? "Ninapatikana" : "Sipatikani"}
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-success/30" />
          <span className="text-xs text-brown-600">Inapatikana</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-gold-500/30" />
          <span className="text-xs text-brown-600">Imebukiwa</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-brown-500/30" />
          <span className="text-xs text-brown-600">Haipatikani</span>
        </div>
      </div>

      {isLoading ? (
        <div className="flex min-h-[400px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
        </div>
      ) : (
        <WeeklyCalendar
          slots={slots}
          onDateChange={() => fetchSchedule()}
        />
      )}

      {!mechanic && !isLoading && (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 shadow-card-default">
          <CalendarDays className="h-12 w-12 text-brown-400" />
          <p className="mt-3 text-sm text-brown-600">
            Huna wasifu wa fundi. Tafadhali kamilisha wasifu wako kwanza.
          </p>
        </div>
      )}
    </div>
  );
}
