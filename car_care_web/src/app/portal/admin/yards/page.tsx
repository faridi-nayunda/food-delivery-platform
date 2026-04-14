"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { CarFront } from "lucide-react";

interface YardItem {
  id: string;
  name: string;
  address: string;
  phone: string;
  isVerified: boolean;
  vehicleCount: number;
  owner?: { name: string | null; phone: string };
  createdAt: string;
  [key: string]: unknown;
}

export default function AdminYardsPage() {
  const [yards, setYards] = useState<YardItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const pageSize = 10;

  const fetchYards = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getYards({ page, limit: pageSize, search: search || undefined });
      setYards(data.data);
      setTotalItems(data.meta?.total || 0);
    } catch {
      setYards([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchYards();
  }, [fetchYards]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const columns: Column<YardItem>[] = [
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
      key: "owner",
      label: "Mmiliki",
      render: (item) => (
        <div>
          <p className="text-brown-700">{item.owner?.name || "-"}</p>
          <p className="text-xs text-brown-500">{item.owner?.phone}</p>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Simu",
    },
    {
      key: "vehicleCount",
      label: "Magari",
      sortable: true,
      render: (item) => (
        <span className="font-medium text-brown-700">
          {item.vehicleCount || 0}
        </span>
      ),
    },
    {
      key: "isVerified",
      label: "Uthibitisho",
      render: (item) => <StatusBadge status={String(item.isVerified)} />,
    },
    {
      key: "createdAt",
      label: "Tarehe",
      sortable: true,
      render: (item) =>
        new Date(item.createdAt).toLocaleDateString("sw-TZ", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Usimamizi wa Yard
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Angalia na simamia yard zote kwenye mfumo
        </p>
      </div>

      <DataTable
        columns={columns}
        data={yards}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tafuta yard..."
        isLoading={isLoading}
        emptyMessage="Hakuna yard bado"
        emptyIcon={<CarFront className="h-10 w-10" />}
      />
    </div>
  );
}
