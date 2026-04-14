"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { MessageSquare, Check, X, Loader2 } from "lucide-react";

interface RequestItem {
  id: string;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  vehicleInfo: string;
  description: string;
  status: string;
  requestedDate: string;
  estimatedCost: number;
  [key: string]: unknown;
}

export default function MechanicRequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [actioningId, setActioningId] = useState<string | null>(null);

  const pageSize = 10;

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, meta } = await api.mechanic.getPendingRequests({ page, limit: pageSize });
      setRequests(Array.isArray(data) ? (data as RequestItem[]) : []);
      setTotalItems(meta?.total || 0);
    } catch {
      setRequests([]);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleAccept = async (item: RequestItem) => {
    setActioningId(item.id);
    try {
      await api.mechanic.acceptRequest(item.id);
      fetchRequests();
    } catch {
      // Error
    } finally {
      setActioningId(null);
    }
  };

  const handleDecline = async (item: RequestItem) => {
    setActioningId(item.id);
    try {
      await api.mechanic.declineRequest(item.id);
      fetchRequests();
    } catch {
      // Error
    } finally {
      setActioningId(null);
    }
  };

  const columns: Column<RequestItem>[] = [
    {
      key: "serviceName",
      label: "Huduma",
      render: (item) => <span className="font-medium text-brown-900">{item.serviceName}</span>,
    },
    {
      key: "customerName",
      label: "Mteja",
      render: (item) => (
        <div>
          <p className="text-brown-900">{item.customerName || "-"}</p>
          <p className="text-xs text-brown-500">{item.customerPhone}</p>
        </div>
      ),
    },
    {
      key: "vehicleInfo",
      label: "Gari",
      render: (item) => <span className="text-brown-700">{item.vehicleInfo || "-"}</span>,
    },
    {
      key: "description",
      label: "Maelezo",
      render: (item) => (
        <p className="max-w-[200px] truncate text-sm text-brown-700">{item.description || "-"}</p>
      ),
    },
    {
      key: "requestedDate",
      label: "Tarehe",
      sortable: true,
      render: (item) =>
        item.requestedDate
          ? new Date(item.requestedDate).toLocaleDateString("sw-TZ", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
    },
    {
      key: "estimatedCost",
      label: "Gharama",
      render: (item) => <span>TZS {(item.estimatedCost || 0).toLocaleString()}</span>,
    },
    {
      key: "actions",
      label: "Vitendo",
      render: (item) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleAccept(item)}
            disabled={actioningId === item.id}
            className="flex items-center gap-1 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success transition-colors hover:bg-success/20 disabled:opacity-50"
          >
            {actioningId === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
            Kubali
          </button>
          <button
            onClick={() => handleDecline(item)}
            disabled={actioningId === item.id}
            className="flex items-center gap-1 rounded-lg bg-error/10 px-3 py-1.5 text-xs font-medium text-error transition-colors hover:bg-error/20 disabled:opacity-50"
          >
            <X className="h-3.5 w-3.5" />
            Kataa
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Maombi ya Huduma
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Maombi yanayosubiri kukubaliwa au kukataliwa
        </p>
      </div>

      <DataTable
        columns={columns}
        data={requests}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="Hakuna maombi mapya"
        emptyIcon={<MessageSquare className="h-10 w-10" />}
      />
    </div>
  );
}
