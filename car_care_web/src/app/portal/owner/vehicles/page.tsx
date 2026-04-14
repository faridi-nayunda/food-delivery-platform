"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { Car, Plus, Edit2, Trash2, Loader2 } from "lucide-react";

interface VehicleItem {
  id: string;
  make: string;
  model: string;
  year: number;
  plateNumber: string;
  mileage: number;
  color: string;
  fuelType: string;
}

const emptyForm = {
  make: "",
  model: "",
  year: new Date().getFullYear(),
  plateNumber: "",
  mileage: 0,
  color: "",
  fuelType: "PETROL",
};

const fuelOptions = [
  { value: "PETROL", label: "Petrol" },
  { value: "DIESEL", label: "Diesel" },
  { value: "ELECTRIC", label: "Umeme" },
  { value: "HYBRID", label: "Hybrid" },
];

export default function OwnerVehiclesPage() {
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<VehicleItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingVehicle, setDeletingVehicle] = useState<VehicleItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchVehicles = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.owner.getVehicles();
      setVehicles(Array.isArray(data.data) ? data.data as VehicleItem[] : []);
    } catch {
      setVehicles([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  const openAddModal = () => {
    setEditingVehicle(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (v: VehicleItem) => {
    setEditingVehicle(v);
    setForm({
      make: v.make,
      model: v.model,
      year: v.year,
      plateNumber: v.plateNumber,
      mileage: v.mileage,
      color: v.color || "",
      fuelType: v.fuelType || "PETROL",
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const body = { ...form, year: Number(form.year), mileage: Number(form.mileage) };
      if (editingVehicle) {
        await api.owner.updateVehicle(editingVehicle.id, body);
      } else {
        await api.owner.createVehicle(body);
      }
      setModalOpen(false);
      fetchVehicles();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClick = (v: VehicleItem) => {
    setDeletingVehicle(v);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingVehicle) return;
    setIsDeleting(true);
    try {
      await api.owner.deleteVehicle(deletingVehicle.id);
      setDeleteModalOpen(false);
      setDeletingVehicle(null);
      fetchVehicles();
    } catch {
      // Error
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">Magari Yangu</h1>
          <p className="mt-1 text-sm text-brown-600">Simamia magari yako yote</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="h-4 w-4" />
          Ongeza Gari
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-6 shadow-card-default">
              <div className="h-5 w-32 rounded bg-offWhite" />
              <div className="mt-3 h-4 w-20 rounded bg-offWhite" />
              <div className="mt-4 flex gap-4">
                <div className="h-4 w-24 rounded bg-offWhite" />
                <div className="h-4 w-16 rounded bg-offWhite" />
              </div>
            </div>
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 shadow-card-default">
          <Car className="h-12 w-12 text-brown-400" />
          <p className="mt-3 text-sm text-brown-600">Bado hujaongeza gari lolote</p>
          <Button className="mt-4" size="sm" onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Ongeza Gari la Kwanza
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="group rounded-xl bg-white p-6 shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading text-base font-semibold text-brown-900">
                    {v.make} {v.model}
                  </h3>
                  <p className="text-xs text-brown-500">{v.year}</p>
                </div>
                <span className="rounded-full bg-gold-500/10 px-2 py-0.5 text-xs font-medium text-gold-500">
                  {v.plateNumber}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-4 text-sm text-brown-700">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-brown-500">Mileage:</span>
                  {v.mileage.toLocaleString()} km
                </div>
                {v.color && (
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-brown-500">Rangi:</span>
                    {v.color}
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-2 border-t border-offWhite pt-3">
                <button
                  onClick={() => openEditModal(v)}
                  className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-brown-600 transition-colors hover:bg-cream hover:text-brown-900"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Hariri
                </button>
                <button
                  onClick={() => handleDeleteClick(v)}
                  className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-error/70 transition-colors hover:bg-error/5 hover:text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Futa
                </button>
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
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Ghairi</Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving || !form.make.trim() || !form.plateNumber.trim()}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editingVehicle ? "Hifadhi" : "Ongeza"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Aina (Make)</label>
              <input type="text" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} placeholder="k.m. Toyota" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Modeli</label>
              <input type="text" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="k.m. Corolla" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Mwaka</label>
              <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} min={1990} max={2030} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Nambari ya Usajili</label>
              <input type="text" value={form.plateNumber} onChange={(e) => setForm({ ...form, plateNumber: e.target.value })} placeholder="k.m. T 123 ABC" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Mileage (km)</label>
              <input type="number" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: Number(e.target.value) })} min={0} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Rangi</label>
              <input type="text" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} placeholder="k.m. Nyeupe" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Aina ya Mafuta</label>
              <select value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500">
                {fuelOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Futa Gari"
        size="sm"
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDeleteModalOpen(false)}>Ghairi</Button>
            <Button size="sm" onClick={handleDeleteConfirm} disabled={isDeleting} className="bg-error hover:bg-error/90">
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Futa
            </Button>
          </>
        }
      >
        <p className="text-sm text-brown-700">
          Una uhakika unataka kufuta gari &quot;{deletingVehicle?.make} {deletingVehicle?.model}&quot;?
        </p>
      </Modal>
    </div>
  );
}
