"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { UserCheck, Plus, Loader2 } from "lucide-react";

interface Garage {
  id: string;
  name: string;
}

interface CustomerItem {
  id: string;
  name: string;
  phone: string;
  totalVisits: number;
  totalSpent: number;
  lastVisit?: string;
  notes?: string;
  [key: string]: unknown;
}

const emptyForm = {
  name: "",
  phone: "",
  notes: "",
};

export default function GarageCustomersPage() {
  const [garage, setGarage] = useState<Garage | null>(null);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingGarage, setIsLoadingGarage] = useState(true);

  // Add customer modal
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const pageSize = 10;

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

  const fetchCustomers = useCallback(async () => {
    if (!garage) return;
    setIsLoading(true);
    try {
      const data = await api.garages.getCustomers(garage.id, {
        page,
        limit: pageSize,
        search: search || undefined,
      });
      setCustomers(data.data);
      setTotalItems(data.meta?.total || data.data.length);
    } catch {
      setCustomers([]);
    } finally {
      setIsLoading(false);
    }
  }, [garage, page, search]);

  useEffect(() => {
    if (garage) {
      fetchCustomers();
    }
  }, [garage, fetchCustomers]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const handleAddCustomer = async () => {
    if (!garage || !form.name.trim() || !form.phone.trim()) return;
    setIsSaving(true);
    try {
      await api.garages.createCustomer(garage.id, form);
      setModalOpen(false);
      setForm(emptyForm);
      fetchCustomers();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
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
        <UserCheck className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna karakana iliyounganishwa</p>
      </div>
    );
  }

  const columns: Column<CustomerItem>[] = [
    {
      key: "name",
      label: "Jina",
      sortable: true,
      render: (item) => (
        <span className="font-medium text-brown-900">{item.name}</span>
      ),
    },
    {
      key: "phone",
      label: "Simu",
      render: (item) => (
        <span className="text-brown-700">{item.phone}</span>
      ),
    },
    {
      key: "totalVisits",
      label: "Ziara",
      sortable: true,
      render: (item) => (
        <span className="text-brown-700">{item.totalVisits || 0}</span>
      ),
    },
    {
      key: "totalSpent",
      label: "Jumla",
      sortable: true,
      render: (item) => (
        <span className="font-medium text-brown-900">
          TZS {(item.totalSpent || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "lastVisit",
      label: "Ziara ya Mwisho",
      render: (item) =>
        item.lastVisit
          ? new Date(item.lastVisit).toLocaleDateString("sw-TZ", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">
            Wateja
          </h1>
          <p className="mt-1 text-sm text-brown-600">
            Angalia na simamia wateja wa karakana yako
          </p>
        </div>
        <Button
          onClick={() => {
            setForm(emptyForm);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Ongeza Mteja
        </Button>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={customers}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tafuta mteja..."
        isLoading={isLoading}
        emptyMessage="Hakuna wateja waliopatikana"
        emptyIcon={<UserCheck className="h-10 w-10" />}
      />

      {/* Add Customer Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Ongeza Mteja"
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
              onClick={handleAddCustomer}
              disabled={isSaving || !form.name.trim() || !form.phone.trim()}
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Ongeza
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">
              Jina
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Jina la mteja"
              className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">
              Simu
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
              placeholder="+255 7XX XXX XXX"
              className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">
              Maelezo
            </label>
            <textarea
              value={form.notes}
              onChange={(e) =>
                setForm({ ...form, notes: e.target.value })
              }
              placeholder="Maelezo ya ziada (hiari)..."
              rows={3}
              className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
