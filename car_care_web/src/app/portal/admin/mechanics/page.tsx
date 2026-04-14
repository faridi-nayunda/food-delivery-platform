"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Wrench } from "lucide-react";

interface MechanicItem {
  id: string;
  user: { id: string; name: string | null; phone: string };
  specialties: string[];
  hourlyRate: number;
  isVerified: boolean;
  isAvailable: boolean;
  rating: number;
  createdAt: string;
  [key: string]: unknown;
}

export default function AdminMechanicsPage() {
  const [mechanics, setMechanics] = useState<MechanicItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const pageSize = 10;

  const fetchMechanics = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getMechanics({ page, limit: pageSize, search: search || undefined });
      setMechanics(data.data);
      setTotalItems(data.meta?.total || 0);
    } catch {
      setMechanics([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchMechanics();
  }, [fetchMechanics]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const columns: Column<MechanicItem>[] = [
    {
      key: "name",
      label: "Jina",
      sortable: true,
      render: (item) => (
        <div>
          <p className="font-medium text-brown-900">{item.user?.name || "-"}</p>
          <p className="text-xs text-brown-500">{item.user?.phone}</p>
        </div>
      ),
    },
    {
      key: "specialties",
      label: "Utaalamu",
      render: (item) => (
        <div className="flex flex-wrap gap-1">
          {(item.specialties || []).slice(0, 2).map((s) => (
            <span
              key={s}
              className="rounded-full bg-gold-500/10 px-2 py-0.5 text-xs font-medium text-gold-500"
            >
              {s}
            </span>
          ))}
          {(item.specialties || []).length > 2 && (
            <span className="text-xs text-brown-500">
              +{item.specialties.length - 2}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "hourlyRate",
      label: "Bei/Saa",
      sortable: true,
      render: (item) => (
        <span className="text-brown-700">
          TZS {(item.hourlyRate || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "rating",
      label: "Ukadiriaji",
      render: (item) => (
        <span className="text-brown-700">{item.rating?.toFixed(1) || "-"}</span>
      ),
    },
    {
      key: "isVerified",
      label: "Uthibitisho",
      render: (item) => <StatusBadge status={String(item.isVerified)} />,
    },
    {
      key: "isAvailable",
      label: "Hali",
      render: (item) => (
        <StatusBadge status={item.isAvailable ? "ACTIVE" : "INACTIVE"} />
      ),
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
          Usimamizi wa Mafundi
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Angalia na simamia mafundi wote kwenye mfumo
        </p>
      </div>

      <DataTable
        columns={columns}
        data={mechanics}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tafuta fundi..."
        isLoading={isLoading}
        emptyMessage="Hakuna mafundi bado"
        emptyIcon={<Wrench className="h-10 w-10" />}
      />
    </div>
  );
}
