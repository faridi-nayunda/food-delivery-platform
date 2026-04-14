"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { Cog, Plus, Loader2 } from "lucide-react";

interface SparePartItem {
  id: string;
  name: string;
  partNumber: string;
  category: string;
  price: number;
  quantity: number;
  condition: string;
  isAvailable: boolean;
  createdAt: string;
  [key: string]: unknown;
}

const emptyForm = { name: "", partNumber: "", category: "", price: 0, quantity: 0, condition: "NEW" };

const conditionOptions = [
  { value: "NEW", label: "Mpya" },
  { value: "USED", label: "Imetumika" },
  { value: "REFURBISHED", label: "Imekarabatiwa" },
];

export default function AdminSparePartsPage() {
  const [parts, setParts] = useState<SparePartItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SparePartItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const pageSize = 10;

  const fetchParts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getSpareParts({ page, limit: pageSize, search: search || undefined });
      setParts(data.data);
      setTotalItems(data.meta?.total || 0);
    } catch {
      setParts([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchParts(); }, [fetchParts]);
  useEffect(() => { setPage(1); }, [search]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (item: SparePartItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      partNumber: item.partNumber || "",
      category: item.category || "",
      price: item.price,
      quantity: item.quantity,
      condition: item.condition || "NEW",
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const body = { ...form, price: Number(form.price), quantity: Number(form.quantity) };
      if (editingItem) {
        await api.admin.updateSparePart(editingItem.id, body);
      } else {
        await api.admin.createSparePart(body);
      }
      setModalOpen(false);
      fetchParts();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  const columns: Column<SparePartItem>[] = [
    {
      key: "name",
      label: "Jina",
      sortable: true,
      render: (item) => (
        <div>
          <p className="font-medium text-brown-900">{item.name}</p>
          {item.partNumber && <p className="text-xs text-brown-500">#{item.partNumber}</p>}
        </div>
      ),
    },
    { key: "category", label: "Kategoria" },
    {
      key: "price",
      label: "Bei",
      sortable: true,
      render: (item) => <span>TZS {item.price.toLocaleString()}</span>,
    },
    {
      key: "quantity",
      label: "Idadi",
      sortable: true,
      render: (item) => (
        <span className={item.quantity === 0 ? "text-error" : "text-brown-700"}>
          {item.quantity}
        </span>
      ),
    },
    {
      key: "condition",
      label: "Hali",
      render: (item) => (
        <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-medium text-brown-700">
          {conditionOptions.find((c) => c.value === item.condition)?.label || item.condition}
        </span>
      ),
    },
    {
      key: "isAvailable",
      label: "Inapatikana",
      render: (item) => <StatusBadge status={item.isAvailable ? "AVAILABLE" : "INACTIVE"} />,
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
          <h1 className="font-heading text-2xl font-bold text-brown-900">Vipuri</h1>
          <p className="mt-1 text-sm text-brown-600">Simamia vipuri vyote kwenye mfumo</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="h-4 w-4" />
          Ongeza Kipuri
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={parts}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tafuta kipuri..."
        isLoading={isLoading}
        emptyMessage="Hakuna vipuri"
        emptyIcon={<Cog className="h-10 w-10" />}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? "Hariri Kipuri" : "Ongeza Kipuri"}
        size="lg"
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Jina</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="k.m. Brake Pad" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Nambari ya Kipuri</label>
              <input type="text" value={form.partNumber} onChange={(e) => setForm({ ...form, partNumber: e.target.value })} placeholder="k.m. BP-2024-001" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Kategoria</label>
              <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="k.m. Brakes, Engine" className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Hali</label>
              <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500">
                {conditionOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Bei (TZS)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} min={0} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Idadi</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} min={0} className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500" />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
