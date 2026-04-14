"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { ParkingSquare, Plus, Loader2 } from "lucide-react";

interface ParkingItem {
  id: string;
  name: string;
  address: string;
  capacity: number;
  pricePerHour: number;
  isActive: boolean;
  createdAt: string;
  [key: string]: unknown;
}

const emptyForm = { name: "", address: "", capacity: 0, pricePerHour: 0 };

export default function AdminParkingPage() {
  const [parkings, setParkings] = useState<ParkingItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ParkingItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const pageSize = 10;

  const fetchParkings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getParkingSpots({ page, limit: pageSize, search: search || undefined });
      setParkings(data.data);
      setTotalItems(data.meta?.total || 0);
    } catch {
      setParkings([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchParkings(); }, [fetchParkings]);
  useEffect(() => { setPage(1); }, [search]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (item: ParkingItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      address: item.address,
      capacity: item.capacity,
      pricePerHour: item.pricePerHour,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const body = { ...form, capacity: Number(form.capacity), pricePerHour: Number(form.pricePerHour) };
      if (editingItem) {
        await api.admin.updateParkingSpot(editingItem.id, body);
      } else {
        await api.admin.createParkingSpot(body);
      }
      setModalOpen(false);
      fetchParkings();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  const columns: Column<ParkingItem>[] = [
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
    {
      key: "capacity",
      label: "Uwezo",
      sortable: true,
      render: (item) => <span>{item.capacity} nafasi</span>,
    },
    {
      key: "pricePerHour",
      label: "Bei/Saa",
      sortable: true,
      render: (item) => <span>TZS {item.pricePerHour.toLocaleString()}</span>,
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
          <h1 className="font-heading text-2xl font-bold text-brown-900">Maegesho</h1>
          <p className="mt-1 text-sm text-brown-600">Simamia maegesho yote kwenye mfumo</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="h-4 w-4" />
          Ongeza Egesho
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={parkings}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tafuta egesho..."
        isLoading={isLoading}
        emptyMessage="Hakuna maegesho"
        emptyIcon={<ParkingSquare className="h-10 w-10" />}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? "Hariri Egesho" : "Ongeza Egesho"}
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
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="k.m. Parking ya Posta" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Anwani</label>
            <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Anwani kamili" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Uwezo (nafasi)</label>
              <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} min={0} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Bei kwa Saa (TZS)</label>
              <input type="number" value={form.pricePerHour} onChange={(e) => setForm({ ...form, pricePerHour: Number(e.target.value) })} min={0} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
