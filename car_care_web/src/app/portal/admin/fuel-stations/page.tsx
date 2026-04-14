"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { Fuel, Plus, Loader2 } from "lucide-react";

interface FuelStationItem {
  id: string;
  name: string;
  address: string;
  phone: string;
  fuelTypes: string[];
  isActive: boolean;
  createdAt: string;
  [key: string]: unknown;
}

const emptyForm = { name: "", address: "", phone: "", fuelTypes: "" };

export default function AdminFuelStationsPage() {
  const [stations, setStations] = useState<FuelStationItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FuelStationItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const pageSize = 10;

  const fetchStations = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getFuelStations({ page, limit: pageSize, search: search || undefined });
      setStations(data.data);
      setTotalItems(data.meta?.total || 0);
    } catch {
      setStations([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchStations(); }, [fetchStations]);
  useEffect(() => { setPage(1); }, [search]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (item: FuelStationItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      address: item.address,
      phone: item.phone || "",
      fuelTypes: (item.fuelTypes || []).join(", "),
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const body = {
        name: form.name,
        address: form.address,
        phone: form.phone,
        fuelTypes: form.fuelTypes.split(",").map((f) => f.trim()).filter(Boolean),
      };
      if (editingItem) {
        await api.admin.updateFuelStation(editingItem.id, body);
      } else {
        await api.admin.createFuelStation(body);
      }
      setModalOpen(false);
      fetchStations();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  const columns: Column<FuelStationItem>[] = [
    {
      key: "name",
      label: "Jina",
      sortable: true,
      render: (item) => (
        <div>
          <p className="font-medium text-brown-900">{item.name}</p>
          <p className="text-xs text-brown-500">{item.address}</p>
        </div>
      ),
    },
    { key: "phone", label: "Simu" },
    {
      key: "fuelTypes",
      label: "Aina za Mafuta",
      render: (item) => (
        <div className="flex flex-wrap gap-1">
          {(item.fuelTypes || []).map((f) => (
            <span key={f} className="rounded-full bg-gold-500/10 px-2 py-0.5 text-xs font-medium text-gold-500">
              {f}
            </span>
          ))}
        </div>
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
        <button
          onClick={() => openEditModal(item)}
          className="rounded-lg bg-cream px-3 py-1.5 text-xs font-medium text-brown-700 transition-colors hover:bg-offWhite"
        >
          Hariri
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">Vituo vya Mafuta</h1>
          <p className="mt-1 text-sm text-brown-600">Simamia vituo vya mafuta vyote</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="h-4 w-4" />
          Ongeza Kituo
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={stations}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tafuta kituo..."
        isLoading={isLoading}
        emptyMessage="Hakuna vituo vya mafuta"
        emptyIcon={<Fuel className="h-10 w-10" />}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? "Hariri Kituo" : "Ongeza Kituo"}
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Ghairi</Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving || !form.name.trim()}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editingItem ? "Hifadhi" : "Ongeza"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Jina</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="k.m. Total Kinondoni" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Anwani</label>
            <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Anwani kamili" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Simu</label>
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+255..." className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Aina za Mafuta (tenganisha kwa koma)</label>
            <input type="text" value={form.fuelTypes} onChange={(e) => setForm({ ...form, fuelTypes: e.target.value })} placeholder="k.m. Petrol, Diesel" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
