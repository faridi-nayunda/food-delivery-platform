"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { StatusBadge } from "@/components/portal/status-badge";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Car,
  Loader2,
  Calendar,
  DollarSign,
} from "lucide-react";

interface Yard {
  id: string;
  name: string;
}

interface VehicleItem {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  status: string;
  color?: string;
  mileage?: number;
  description?: string;
  images?: string[];
}

const statusFilterOptions = [
  { value: "", label: "Hali Zote" },
  { value: "AVAILABLE", label: "Inapatikana" },
  { value: "RESERVED", label: "Imehifadhiwa" },
  { value: "SOLD", label: "Imeuzwa" },
];

const emptyForm = {
  make: "",
  model: "",
  year: new Date().getFullYear(),
  price: 0,
  color: "",
  mileage: 0,
  description: "",
  status: "AVAILABLE",
};

export default function YardInventoryPage() {
  const [yard, setYard] = useState<Yard | null>(null);
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingYard, setIsLoadingYard] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<VehicleItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  // Delete confirmation
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingVehicle, setDeletingVehicle] = useState<VehicleItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const fetchVehicles = useCallback(async () => {
    if (!yard) return;
    setIsLoading(true);
    try {
      const res = await api.yards.getVehicles(yard.id, { status: statusFilter || undefined });
      setVehicles(res.data as VehicleItem[]);
    } catch {
      setVehicles([]);
    } finally {
      setIsLoading(false);
    }
  }, [yard, statusFilter]);

  useEffect(() => {
    if (yard) {
      fetchVehicles();
    }
  }, [yard, fetchVehicles]);

  const openAddModal = () => {
    setEditingVehicle(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (vehicle: VehicleItem) => {
    setEditingVehicle(vehicle);
    setForm({
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      price: vehicle.price,
      color: vehicle.color || "",
      mileage: vehicle.mileage || 0,
      description: vehicle.description || "",
      status: vehicle.status,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!yard || !form.make.trim() || !form.model.trim()) return;
    setIsSaving(true);
    try {
      if (editingVehicle) {
        await api.yards.updateVehicle(yard.id, editingVehicle.id, form);
      } else {
        await api.yards.createVehicle(yard.id, form);
      }
      setModalOpen(false);
      fetchVehicles();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClick = (vehicle: VehicleItem) => {
    setDeletingVehicle(vehicle);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!yard || !deletingVehicle) return;
    setIsDeleting(true);
    try {
      await api.yards.deleteVehicle(deletingVehicle.id);
      setDeleteModalOpen(false);
      setDeletingVehicle(null);
      fetchVehicles();
    } catch {
      // Error
    } finally {
      setIsDeleting(false);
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
        <Package className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna yard iliyounganishwa</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">
            Magari ya Yard
          </h1>
          <p className="mt-1 text-sm text-brown-600">
            Simamia magari yote ya yard yako
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-offWhite bg-cream px-3 py-2.5 text-sm text-brown-900 transition-colors focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
          >
            {statusFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <Button onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Ongeza Gari
          </Button>
        </div>
      </div>

      {/* Vehicle Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl bg-white p-6 shadow-card-default"
            >
              <div className="h-32 w-full rounded-lg bg-offWhite" />
              <div className="mt-4 h-5 w-32 rounded bg-offWhite" />
              <div className="mt-2 h-4 w-24 rounded bg-offWhite" />
            </div>
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 shadow-card-default">
          <Car className="h-12 w-12 text-brown-400" />
          <p className="mt-3 text-sm text-brown-600">
            Bado hujaongeza gari lolote
          </p>
          <Button className="mt-4" size="sm" onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Ongeza Gari la Kwanza
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              className="group rounded-xl bg-white shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift"
            >
              {/* Vehicle image placeholder */}
              <div className="flex h-36 items-center justify-center rounded-t-xl bg-cream">
                <Car className="h-16 w-16 text-brown-400/30" />
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-brown-900">
                      {vehicle.make} {vehicle.model}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-brown-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {vehicle.year}
                      </div>
                      {vehicle.color && (
                        <span>| {vehicle.color}</span>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={vehicle.status} />
                </div>

                <div className="mt-3 flex items-center gap-1 text-lg font-bold text-gold-500">
                  <DollarSign className="h-4 w-4" />
                  TZS {vehicle.price.toLocaleString()}
                </div>

                {vehicle.mileage !== undefined && vehicle.mileage > 0 && (
                  <p className="mt-1 text-xs text-brown-500">
                    {vehicle.mileage.toLocaleString()} km
                  </p>
                )}

                <div className="mt-4 flex gap-2 border-t border-offWhite pt-3">
                  <button
                    onClick={() => openEditModal(vehicle)}
                    className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-brown-600 transition-colors hover:bg-cream hover:text-brown-900"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Hariri
                  </button>
                  <button
                    onClick={() => handleDeleteClick(vehicle)}
                    className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-error/70 transition-colors hover:bg-error/5 hover:text-error"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Futa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingVehicle ? "Hariri Gari" : "Ongeza Gari"}
        size="lg"
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Ghairi
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isSaving || !form.make.trim() || !form.model.trim()}
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              {editingVehicle ? "Hifadhi" : "Ongeza"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Chapa (Make)
              </label>
              <input
                type="text"
                value={form.make}
                onChange={(e) =>
                  setForm({ ...form, make: e.target.value })
                }
                placeholder="k.m. Toyota"
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Modeli
              </label>
              <input
                type="text"
                value={form.model}
                onChange={(e) =>
                  setForm({ ...form, model: e.target.value })
                }
                placeholder="k.m. Land Cruiser"
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Mwaka
              </label>
              <input
                type="number"
                value={form.year}
                onChange={(e) =>
                  setForm({ ...form, year: Number(e.target.value) })
                }
                min={1990}
                max={new Date().getFullYear() + 1}
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Bei (TZS)
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: Number(e.target.value) })
                }
                min={0}
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Rangi
              </label>
              <input
                type="text"
                value={form.color}
                onChange={(e) =>
                  setForm({ ...form, color: e.target.value })
                }
                placeholder="k.m. Nyeupe"
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Kilomita
              </label>
              <input
                type="number"
                value={form.mileage}
                onChange={(e) =>
                  setForm({ ...form, mileage: Number(e.target.value) })
                }
                min={0}
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
            {editingVehicle && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brown-900">
                  Hali
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
                >
                  <option value="AVAILABLE">Inapatikana</option>
                  <option value="RESERVED">Imehifadhiwa</option>
                  <option value="SOLD">Imeuzwa</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">
              Maelezo
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Maelezo ya gari..."
              rows={3}
              className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Futa Gari"
        size="sm"
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteModalOpen(false)}
            >
              Ghairi
            </Button>
            <Button
              size="sm"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-error hover:bg-error/90"
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Futa
            </Button>
          </>
        }
      >
        <p className="text-sm text-brown-700">
          Una uhakika unataka kufuta gari &quot;{deletingVehicle?.make}{" "}
          {deletingVehicle?.model}&quot;? Kitendo hiki hakiwezi kutenduliwa.
        </p>
      </Modal>
    </div>
  );
}
