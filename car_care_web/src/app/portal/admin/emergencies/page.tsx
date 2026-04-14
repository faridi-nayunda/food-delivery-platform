"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { AlertTriangle, Loader2 } from "lucide-react";

interface EmergencyItem {
  id: string;
  user: { name: string | null; phone: string };
  type: string;
  description: string;
  status: string;
  location: string;
  createdAt: string;
  [key: string]: unknown;
}

const statusTabs = [
  { value: "", label: "Zote" },
  { value: "OPEN", label: "Wazi" },
  { value: "IN_PROGRESS", label: "Inaendelea" },
  { value: "RESOLVED", label: "Imetatuliwa" },
];

export default function AdminEmergenciesPage() {
  const [emergencies, setEmergencies] = useState<EmergencyItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const pageSize = 10;

  const fetchEmergencies = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number | undefined> = { page, limit: pageSize };
      if (activeTab) params.status = activeTab;
      const data = await api.admin.getEmergencies(params);
      setEmergencies(data.data);
      setTotalItems(data.meta?.total || 0);
    } catch {
      setEmergencies([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, activeTab]);

  useEffect(() => { fetchEmergencies(); }, [fetchEmergencies]);
  useEffect(() => { setPage(1); }, [activeTab]);

  const handleStatusUpdate = async (item: EmergencyItem, newStatus: string) => {
    setUpdatingId(item.id);
    try {
      await api.admin.updateEmergencyStatus(item.id, newStatus);
      fetchEmergencies();
    } catch {
      // Error
    } finally {
      setUpdatingId(null);
    }
  };

  const columns: Column<EmergencyItem>[] = [
    {
      key: "user",
      label: "Mtumiaji",
      render: (item) => (
        <div>
          <p className="font-medium text-brown-900">{item.user?.name || "-"}</p>
          <p className="text-xs text-brown-500">{item.user?.phone}</p>
        </div>
      ),
    },
    {
      key: "type",
      label: "Aina",
      render: (item) => (
        <span className="rounded-full bg-error/10 px-2 py-0.5 text-xs font-medium text-error">
          {item.type}
        </span>
      ),
    },
    {
      key: "description",
      label: "Maelezo",
      render: (item) => (
        <p className="max-w-[200px] truncate text-sm text-brown-700">
          {item.description}
        </p>
      ),
    },
    {
      key: "location",
      label: "Eneo",
      render: (item) => <span className="text-sm text-brown-600">{item.location}</span>,
    },
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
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
    {
      key: "actions",
      label: "Vitendo",
      render: (item) => {
        if (item.status === "RESOLVED") return <span className="text-xs text-brown-500">-</span>;
        const nextStatus = item.status === "OPEN" ? "IN_PROGRESS" : "RESOLVED";
        const label = item.status === "OPEN" ? "Anza" : "Tatua";
        return (
          <button
            onClick={() => handleStatusUpdate(item, nextStatus)}
            disabled={updatingId === item.id}
            className="flex items-center gap-1 rounded-lg bg-gold-500/10 px-3 py-1.5 text-xs font-medium text-gold-500 transition-colors hover:bg-gold-500/20 disabled:opacity-50"
          >
            {updatingId === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {label}
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Dharura
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Simamia maombi ya dharura kutoka kwa watumiaji
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-1 rounded-lg bg-white p-1 shadow-card-default">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`flex-1 rounded-md px-4 py-2.5 text-sm font-medium transition-all ${
              activeTab === tab.value
                ? "bg-gold-500 text-white shadow-sm"
                : "text-brown-600 hover:bg-cream hover:text-brown-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={emergencies}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="Hakuna dharura"
        emptyIcon={<AlertTriangle className="h-10 w-10" />}
      />
    </div>
  );
}
