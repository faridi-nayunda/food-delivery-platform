"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { StatCard } from "@/components/portal/stat-card";
import { DataTable, Column } from "@/components/portal/data-table";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { Droplets, Plus, DollarSign, TrendingUp, Fuel, Loader2 } from "lucide-react";

interface VehicleItem {
  id: string;
  make: string;
  model: string;
  plateNumber: string;
}

interface FuelLogItem {
  id: string;
  date: string;
  liters: number;
  pricePerLiter: number;
  totalCost: number;
  mileage: number;
  station: string;
  fuelType: string;
  [key: string]: unknown;
}

interface FuelStats {
  totalSpent: number;
  totalLiters: number;
  avgPerLiter: number;
  avgPerKm: number;
}

const emptyForm = {
  date: new Date().toISOString().split("T")[0],
  liters: "",
  pricePerLiter: "",
  mileage: "",
  station: "",
  fuelType: "PETROL",
};

export default function OwnerFuelLogsPage() {
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [logs, setLogs] = useState<FuelLogItem[]>([]);
  const [stats, setStats] = useState<FuelStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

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

  const fetchLogs = useCallback(async () => {
    if (!selectedVehicle) return;
    setIsLoadingLogs(true);
    try {
      const [logsData, statsData] = await Promise.all([
        api.owner.getFuelLogs(selectedVehicle),
        api.owner.getFuelStats(selectedVehicle),
      ]);
      setLogs(Array.isArray(logsData.data) ? logsData.data as FuelLogItem[] : []);
      setStats(statsData.data as FuelStats);
    } catch {
      setLogs([]);
      setStats(null);
    } finally {
      setIsLoadingLogs(false);
    }
  }, [selectedVehicle]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const handleSave = async () => {
    if (!selectedVehicle) return;
    setIsSaving(true);
    try {
      await api.owner.createFuelLog({
        vehicleId: selectedVehicle,
        date: form.date,
        liters: Number(form.liters),
        pricePerLiter: Number(form.pricePerLiter),
        mileage: Number(form.mileage),
        station: form.station,
        fuelType: form.fuelType,
      });
      setModalOpen(false);
      setForm(emptyForm);
      fetchLogs();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  const columns: Column<FuelLogItem>[] = [
    {
      key: "date",
      label: "Tarehe",
      sortable: true,
      render: (item) =>
        new Date(item.date).toLocaleDateString("sw-TZ", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
    {
      key: "liters",
      label: "Lita",
      render: (item) => <span>{item.liters.toFixed(1)} L</span>,
    },
    {
      key: "pricePerLiter",
      label: "Bei/Lita",
      render: (item) => <span>TZS {item.pricePerLiter.toLocaleString()}</span>,
    },
    {
      key: "totalCost",
      label: "Jumla",
      sortable: true,
      render: (item) => (
        <span className="font-medium">TZS {item.totalCost.toLocaleString()}</span>
      ),
    },
    {
      key: "mileage",
      label: "Mileage",
      render: (item) => <span>{item.mileage.toLocaleString()} km</span>,
    },
    {
      key: "station",
      label: "Kituo",
      render: (item) => <span className="text-brown-700">{item.station || "-"}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">Rekodi za Mafuta</h1>
          <p className="mt-1 text-sm text-brown-600">Fuatilia matumizi ya mafuta ya magari yako</p>
        </div>
        <Button onClick={() => { setForm(emptyForm); setModalOpen(true); }}>
          <Plus className="h-4 w-4" />
          Ongeza Rekodi
        </Button>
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

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={<DollarSign className="h-6 w-6" />} value={`TZS ${stats.totalSpent.toLocaleString()}`} label="Jumla ya Matumizi" />
          <StatCard icon={<Droplets className="h-6 w-6" />} value={`${stats.totalLiters.toFixed(0)} L`} label="Jumla ya Lita" />
          <StatCard icon={<TrendingUp className="h-6 w-6" />} value={`TZS ${stats.avgPerLiter.toLocaleString()}`} label="Wastani/Lita" />
          <StatCard icon={<Fuel className="h-6 w-6" />} value={`TZS ${stats.avgPerKm.toFixed(0)}`} label="Wastani/km" />
        </div>
      )}

      <DataTable
        columns={columns}
        data={logs}
        isLoading={isLoading || isLoadingLogs}
        emptyMessage="Hakuna rekodi za mafuta"
        emptyIcon={<Droplets className="h-10 w-10" />}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Ongeza Rekodi ya Mafuta"
        size="lg"
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Ghairi</Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving || !form.liters || !form.pricePerLiter}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Ongeza
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Tarehe</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Kituo</label>
              <input type="text" value={form.station} onChange={(e) => setForm({ ...form, station: e.target.value })} placeholder="k.m. Total Kinondoni" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Lita</label>
              <input type="number" value={form.liters} onChange={(e) => setForm({ ...form, liters: e.target.value })} min={0} step={0.1} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Bei/Lita (TZS)</label>
              <input type="number" value={form.pricePerLiter} onChange={(e) => setForm({ ...form, pricePerLiter: e.target.value })} min={0} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Mileage (km)</label>
              <input type="number" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} min={0} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
