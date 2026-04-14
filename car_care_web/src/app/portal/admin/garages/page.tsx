"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Warehouse } from "lucide-react";

interface GarageItem {
  id: string;
  name: string;
  owner?: { name: string | null; phone: string };
  ownerName?: string;
  type: string;
  city: string;
  isVerified: boolean;
  status: string;
  createdAt: string;
  [key: string]: unknown;
}

const statusFilterOptions = [
  { value: "", label: "Hali Zote" },
  { value: "ACTIVE", label: "Hai" },
  { value: "INACTIVE", label: "Haifanyi kazi" },
  { value: "PENDING", label: "Inasubiri" },
];

export default function GaragesPage() {
  const [garages, setGarages] = useState<GarageItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const pageSize = 10;

  const fetchGarages = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getGarages({
        page,
        limit: pageSize,
        search: search || undefined,
        status: statusFilter || undefined,
      });
      setGarages(data.data);
      setTotalItems(data.meta?.total || data.data.length);
    } catch {
      setGarages([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchGarages();
  }, [fetchGarages]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const columns: Column<GarageItem>[] = [
    {
      key: "name",
      label: "Jina",
      sortable: true,
      render: (item) => (
        <span className="font-medium text-brown-900">{item.name}</span>
      ),
    },
    {
      key: "owner",
      label: "Mmiliki",
      render: (item) => (
        <span className="text-brown-700">
          {item.owner?.name || item.ownerName || "-"}
        </span>
      ),
    },
    {
      key: "type",
      label: "Aina",
      render: (item) => (
        <span className="text-brown-700">{item.type || "-"}</span>
      ),
    },
    {
      key: "city",
      label: "Jiji",
      sortable: true,
      render: (item) => (
        <span className="text-brown-700">{item.city || "-"}</span>
      ),
    },
    {
      key: "isVerified",
      label: "Imethibitishwa",
      render: (item) => (
        <StatusBadge status={String(item.isVerified)} />
      ),
    },
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Usimamizi wa Karakana
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Angalia na simamia karakana zote kwenye mfumo
        </p>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={garages}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tafuta karakana..."
        isLoading={isLoading}
        emptyMessage="Hakuna karakana zilizopatikana"
        emptyIcon={<Warehouse className="h-10 w-10" />}
        headerActions={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-offWhite bg-cream px-3 py-2 text-sm text-brown-900 transition-colors focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
          >
            {statusFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        }
      />
    </div>
  );
}
