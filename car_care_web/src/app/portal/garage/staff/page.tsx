"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { UsersRound, Plus, Trash2, Loader2 } from "lucide-react";

interface Garage {
  id: string;
  name: string;
}

interface StaffItem {
  id: string;
  name: string;
  role: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
  [key: string]: unknown;
}

const emptyForm = { name: "", role: "MECHANIC", phone: "" };
const roleOptions = [
  { value: "MECHANIC", label: "Fundi" },
  { value: "RECEPTIONIST", label: "Mapokezi" },
  { value: "MANAGER", label: "Meneja" },
  { value: "OTHER", label: "Nyingine" },
];

export default function GarageStaffPage() {
  const [garage, setGarage] = useState<Garage | null>(null);
  const [staff, setStaff] = useState<StaffItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingGarage, setIsLoadingGarage] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingStaff, setDeletingStaff] = useState<StaffItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    async function fetchGarage() {
      try {
        const data = await api.garages.getMyGarages();
        if (data.data.length > 0) setGarage(data.data[0]);
      } catch {
        // No garage
      } finally {
        setIsLoadingGarage(false);
      }
    }
    fetchGarage();
  }, []);

  const fetchStaff = useCallback(async () => {
    if (!garage) return;
    setIsLoading(true);
    try {
      const data = await api.garages.getStaff(garage.id);
      setStaff(Array.isArray(data.data) ? data.data : []);
    } catch {
      setStaff([]);
    } finally {
      setIsLoading(false);
    }
  }, [garage]);

  useEffect(() => { if (garage) fetchStaff(); }, [garage, fetchStaff]);

  const openAddModal = () => {
    setEditingStaff(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (s: StaffItem) => {
    setEditingStaff(s);
    setForm({ name: s.name, role: s.role, phone: s.phone });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!garage) return;
    setIsSaving(true);
    try {
      if (editingStaff) {
        await api.garages.updateStaff(garage.id, editingStaff.id, form);
      } else {
        await api.garages.createStaff(garage.id, form);
      }
      setModalOpen(false);
      fetchStaff();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!garage || !deletingStaff) return;
    setIsDeleting(true);
    try {
      await api.garages.deleteStaff(deletingStaff.id);
      setDeleteModalOpen(false);
      setDeletingStaff(null);
      fetchStaff();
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
        <UsersRound className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna karakana iliyounganishwa</p>
      </div>
    );
  }

  const columns: Column<StaffItem>[] = [
    {
      key: "name",
      label: "Jina",
      sortable: true,
      render: (item) => <span className="font-medium text-brown-900">{item.name}</span>,
    },
    { key: "phone", label: "Simu" },
    {
      key: "role",
      label: "Jukumu",
      render: (item) => (
        <span className="rounded-full bg-gold-500/10 px-2 py-0.5 text-xs font-medium text-gold-500">
          {roleOptions.find((r) => r.value === item.role)?.label || item.role}
        </span>
      ),
    },
    {
      key: "isActive",
      label: "Hali",
      render: (item) => <StatusBadge status={item.isActive ? "ACTIVE" : "INACTIVE"} />,
    },
    {
      key: "actions",
      label: "Vitendo",
      render: (item) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEditModal(item)}
            className="rounded-lg bg-cream px-3 py-1.5 text-xs font-medium text-brown-700 transition-colors hover:bg-offWhite"
          >
            Hariri
          </button>
          <button
            onClick={() => { setDeletingStaff(item); setDeleteModalOpen(true); }}
            className="flex items-center gap-1 rounded-lg bg-error/10 px-3 py-1.5 text-xs font-medium text-error transition-colors hover:bg-error/20"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">Wafanyakazi</h1>
          <p className="mt-1 text-sm text-brown-600">Simamia wafanyakazi wa karakana yako</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="h-4 w-4" />
          Ongeza Mfanyakazi
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={staff}
        isLoading={isLoading}
        emptyMessage="Hakuna wafanyakazi"
        emptyIcon={<UsersRound className="h-10 w-10" />}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStaff ? "Hariri Mfanyakazi" : "Ongeza Mfanyakazi"}
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Ghairi</Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving || !form.name.trim()}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editingStaff ? "Hifadhi" : "Ongeza"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Jina</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jina kamili" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Simu</label>
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+255..." className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Jukumu</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500">
              {roleOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Futa Mfanyakazi"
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
          Una uhakika unataka kumfuta &quot;{deletingStaff?.name}&quot;?
        </p>
      </Modal>
    </div>
  );
}
