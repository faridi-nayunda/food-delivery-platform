"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import {
  Wrench,
  Plus,
  Edit2,
  Trash2,
  Clock,
  DollarSign,
  Loader2,
} from "lucide-react";

interface Garage {
  id: string;
  name: string;
}

interface ServiceItem {
  id: string;
  name: string;
  nameEn?: string;
  category: string;
  basePrice: number;
  estimatedMinutes: number;
  description?: string;
}

const categoryOptions = [
  { value: "MAINTENANCE", label: "Matengenezo" },
  { value: "REPAIR", label: "Ukarabati" },
  { value: "BODY_WORK", label: "Body Work" },
  { value: "ELECTRICAL", label: "Umeme" },
  { value: "DIAGNOSTICS", label: "Uchunguzi" },
  { value: "TIRES", label: "Matairi" },
  { value: "OTHER", label: "Nyingine" },
];

const emptyForm = {
  name: "",
  nameEn: "",
  category: "MAINTENANCE",
  basePrice: 0,
  estimatedMinutes: 30,
  description: "",
};

export default function GarageServicesPage() {
  const [garage, setGarage] = useState<Garage | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingGarage, setIsLoadingGarage] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  // Delete confirmation
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingService, setDeletingService] = useState<ServiceItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch garage
  useEffect(() => {
    async function fetchGarage() {
      try {
        const data = await api.garages.getMyGarages();
        if (data.data.length > 0) {
          setGarage(data.data[0]);
        }
      } catch {
        // No garage
      } finally {
        setIsLoadingGarage(false);
      }
    }
    fetchGarage();
  }, []);

  const fetchServices = useCallback(async () => {
    if (!garage) return;
    setIsLoading(true);
    try {
      const data = await api.garages.getServices(garage.id);
      setServices(data.data);
    } catch {
      setServices([]);
    } finally {
      setIsLoading(false);
    }
  }, [garage]);

  useEffect(() => {
    if (garage) {
      fetchServices();
    }
  }, [garage, fetchServices]);

  const openAddModal = () => {
    setEditingService(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (service: ServiceItem) => {
    setEditingService(service);
    setForm({
      name: service.name,
      nameEn: service.nameEn || "",
      category: service.category,
      basePrice: service.basePrice,
      estimatedMinutes: service.estimatedMinutes,
      description: service.description || "",
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!garage || !form.name.trim()) return;
    setIsSaving(true);
    try {
      if (editingService) {
        await api.garages.updateService(garage.id, editingService.id, form);
      } else {
        await api.garages.createService(garage.id, form);
      }
      setModalOpen(false);
      fetchServices();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClick = (service: ServiceItem) => {
    setDeletingService(service);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!garage || !deletingService) return;
    setIsDeleting(true);
    try {
      await api.garages.deleteService(deletingService.id);
      setDeleteModalOpen(false);
      setDeletingService(null);
      fetchServices();
    } catch {
      // Error
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoadingGarage) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
      </div>
    );
  }

  if (!garage) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <Wrench className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna karakana iliyounganishwa</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">
            Huduma za Karakana
          </h1>
          <p className="mt-1 text-sm text-brown-600">
            Simamia huduma zinazotolewa na karakana yako
          </p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="h-4 w-4" />
          Ongeza Huduma
        </Button>
      </div>

      {/* Services Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl bg-white p-6 shadow-card-default"
            >
              <div className="h-5 w-32 rounded bg-offWhite" />
              <div className="mt-3 h-4 w-20 rounded bg-offWhite" />
              <div className="mt-4 flex gap-4">
                <div className="h-4 w-24 rounded bg-offWhite" />
                <div className="h-4 w-16 rounded bg-offWhite" />
              </div>
            </div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 shadow-card-default">
          <Wrench className="h-12 w-12 text-brown-400" />
          <p className="mt-3 text-sm text-brown-600">
            Bado hujaongeza huduma yoyote
          </p>
          <Button className="mt-4" size="sm" onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Ongeza Huduma ya Kwanza
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.id}
              className="group rounded-xl bg-white p-6 shadow-card-default transition-all duration-300 hover:-translate-y-1 hover:shadow-hover-lift"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading text-base font-semibold text-brown-900">
                    {service.name}
                  </h3>
                  {service.nameEn && (
                    <p className="text-xs text-brown-500">{service.nameEn}</p>
                  )}
                </div>
                <span className="rounded-full bg-gold-500/10 px-2 py-0.5 text-xs font-medium text-gold-500">
                  {categoryOptions.find((c) => c.value === service.category)
                    ?.label || service.category}
                </span>
              </div>

              {service.description && (
                <p className="mt-2 line-clamp-2 text-xs text-brown-600">
                  {service.description}
                </p>
              )}

              <div className="mt-4 flex items-center gap-4 text-sm text-brown-700">
                <div className="flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5 text-gold-500" />
                  TZS {service.basePrice.toLocaleString()}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-gold-500" />
                  {service.estimatedMinutes} dk
                </div>
              </div>

              <div className="mt-4 flex gap-2 border-t border-offWhite pt-3">
                <button
                  onClick={() => openEditModal(service)}
                  className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-brown-600 transition-colors hover:bg-cream hover:text-brown-900"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Hariri
                </button>
                <button
                  onClick={() => handleDeleteClick(service)}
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
        title={editingService ? "Hariri Huduma" : "Ongeza Huduma"}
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
              disabled={isSaving || !form.name.trim()}
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              {editingService ? "Hifadhi" : "Ongeza"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Jina (Kiswahili)
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="k.m. Kubadilisha mafuta"
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Jina (English)
              </label>
              <input
                type="text"
                value={form.nameEn}
                onChange={(e) =>
                  setForm({ ...form, nameEn: e.target.value })
                }
                placeholder="e.g. Oil Change"
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">
              Kategoria
            </label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
              className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
            >
              {categoryOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Bei (TZS)
              </label>
              <input
                type="number"
                value={form.basePrice}
                onChange={(e) =>
                  setForm({
                    ...form,
                    basePrice: Number(e.target.value),
                  })
                }
                min={0}
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">
                Muda (dakika)
              </label>
              <input
                type="number"
                value={form.estimatedMinutes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    estimatedMinutes: Number(e.target.value),
                  })
                }
                min={1}
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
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
              placeholder="Maelezo ya huduma..."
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
        title="Futa Huduma"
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
          Una uhakika unataka kufuta huduma &quot;{deletingService?.name}&quot;?
          Kitendo hiki hakiwezi kutenduliwa.
        </p>
      </Modal>
    </div>
  );
}
