"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Button } from "@/components/ui/button";
import { Briefcase, Play, CheckCircle, Loader2 } from "lucide-react";

interface JobItem {
  id: string;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  vehicleInfo: string;
  status: string;
  scheduledDate: string;
  amount: number;
  [key: string]: unknown;
}

const statusTabs = [
  { value: "", label: "Zote" },
  { value: "SCHEDULED", label: "Imepangwa" },
  { value: "IN_PROGRESS", label: "Inaendelea" },
  { value: "COMPLETED", label: "Imekamilika" },
];

export default function MechanicJobsPage() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const pageSize = 10;

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {
        page,
        limit: pageSize,
      };
      if (activeTab) params.status = activeTab;
      const { data, meta } = await api.mechanic.getServiceRequests(params);
      setJobs(Array.isArray(data) ? (data as JobItem[]) : []);
      setTotalItems(meta?.total || 0);
    } catch {
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, activeTab]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);
  useEffect(() => { setPage(1); }, [activeTab]);

  const handleStatusUpdate = async (item: JobItem, newStatus: string) => {
    setUpdatingId(item.id);
    try {
      await api.mechanic.completeRequest(item.id);
      fetchJobs();
    } catch {
      // Error
    } finally {
      setUpdatingId(null);
    }
  };

  const columns: Column<JobItem>[] = [
    {
      key: "serviceName",
      label: "Huduma",
      sortable: true,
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
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: "scheduledDate",
      label: "Tarehe",
      sortable: true,
      render: (item) =>
        item.scheduledDate
          ? new Date(item.scheduledDate).toLocaleDateString("sw-TZ", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
    },
    {
      key: "amount",
      label: "Kiasi",
      render: (item) => <span>TZS {(item.amount || 0).toLocaleString()}</span>,
    },
    {
      key: "actions",
      label: "Vitendo",
      render: (item) => {
        if (item.status === "COMPLETED" || item.status === "CANCELLED") {
          return <span className="text-xs text-brown-500">-</span>;
        }
        if (item.status === "SCHEDULED") {
          return (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleStatusUpdate(item, "IN_PROGRESS")}
              disabled={updatingId === item.id}
            >
              {updatingId === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
              Anza
            </Button>
          );
        }
        return (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleStatusUpdate(item, "COMPLETED")}
            disabled={updatingId === item.id}
          >
            {updatingId === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="h-3.5 w-3.5" />}
            Maliza
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">Kazi Zangu</h1>
        <p className="mt-1 text-sm text-brown-600">Simamia kazi zako zote</p>
      </div>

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
        data={jobs}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="Hakuna kazi"
        emptyIcon={<Briefcase className="h-10 w-10" />}
      />
    </div>
  );
}
