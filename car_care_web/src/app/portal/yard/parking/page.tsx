"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { ParkingSquare, Plus, Loader2, MapPin } from "lucide-react";

interface YardItem {
  id: string;
  name: string;
}

interface ParkingSpace {
  id: string;
  name: string;
  capacity: number;
  occupied: number;
  pricePerDay: number;
  description: string;
}

const emptyForm = { name: "", capacity: 0, pricePerDay: 0, description: "" };

export default function YardParkingPage() {
  const [yard, setYard] = useState<YardItem | null>(null);
  const [spaces, setSpaces] = useState<ParkingSpace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingYard, setIsLoadingYard] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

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

  const fetchSpaces = useCallback(async () => {
    if (!yard) return;
    setIsLoading(true);
    try {
      const res = await api.yards.getParkingSpaces(yard.id);
      setSpaces(res.data as ParkingSpace[]);
    } catch {
      setSpaces([]);
    } finally {
      setIsLoading(false);
    }
  }, [yard]);

  useEffect(() => { if (yard) fetchSpaces(); }, [yard, fetchSpaces]);

  const handleSave = async () => {
    if (!yard) return;
    setIsSaving(true);
    try {
      await api.yards.createParkingSpace(yard.id, {
        ...form,
        capacity: Number(form.capacity),
        pricePerDay: Number(form.pricePerDay),
      });
      setModalOpen(false);
      setForm(emptyForm);
      fetchSpaces();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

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
        <ParkingSquare className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna yard iliyounganishwa</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">Maegesho ya Yard</h1>
          <p className="mt-1 text-sm text-brown-600">Simamia nafasi za maegesho kwenye yard yako</p>
        </div>
        <Button onClick={() => { setForm(emptyForm); setModalOpen(true); }}>
          <Plus className="h-4 w-4" />
          Ongeza Nafasi
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-6 shadow-card-default">
              <div className="h-5 w-32 rounded bg-offWhite" />
              <div className="mt-3 h-4 w-24 rounded bg-offWhite" />
            </div>
          ))}
        </div>
      ) : spaces.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 shadow-card-default">
          <ParkingSquare className="h-12 w-12 text-brown-400" />
          <p className="mt-3 text-sm text-brown-600">Hakuna nafasi za maegesho bado</p>
          <Button className="mt-4" size="sm" onClick={() => { setForm(emptyForm); setModalOpen(true); }}>
            <Plus className="h-4 w-4" />
            Ongeza Nafasi ya Kwanza
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spaces.map((space) => (
            <div
              key={space.id}
              className="rounded-xl bg-white p-6 shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift"
            >
              <div className="flex items-start justify-between">
                <h3 className="font-heading text-base font-semibold text-brown-900">
                  {space.name}
                </h3>
                <span className="rounded-full bg-gold-500/10 px-2 py-0.5 text-xs font-medium text-gold-500">
                  TZS {space.pricePerDay.toLocaleString()}/siku
                </span>
              </div>

              {space.description && (
                <p className="mt-2 text-xs text-brown-600">{space.description}</p>
              )}

              <div className="mt-4 flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-sm">
                  <MapPin className="h-3.5 w-3.5 text-brown-400" />
                  <span className="text-brown-700">
                    {space.occupied || 0}/{space.capacity} zimejaa
                  </span>
                </div>
              </div>

              {/* Occupancy bar */}
              <div className="mt-3">
                <div className="h-2 w-full rounded-full bg-offWhite">
                  <div
                    className="h-2 rounded-full bg-gold-500 transition-all"
                    style={{
                      width: `${Math.min(
                        ((space.occupied || 0) / (space.capacity || 1)) * 100,
                        100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Ongeza Nafasi ya Maegesho"
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Ghairi</Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving || !form.name.trim()}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Ongeza
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Jina</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="k.m. Sehemu A" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Uwezo (nafasi)</label>
              <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} min={0} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Bei kwa Siku (TZS)</label>
              <input type="number" value={form.pricePerDay} onChange={(e) => setForm({ ...form, pricePerDay: Number(e.target.value) })} min={0} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Maelezo</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Maelezo ya nafasi..." rows={3} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
