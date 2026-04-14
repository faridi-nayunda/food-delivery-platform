"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Button } from "@/components/ui/button";
import { Briefcase, Play, CheckCircle, Loader2 } from "lucide-react";

interface Garage {
  id: string;
  name: string;
}

interface JobItem {
  id: string;
  vehicleMake: string;
  vehicleModel: string;
  vehiclePlate?: string;
  serviceName: string;
  mechanicName: string;
  status: string;
  amount: number;
  scheduledAt?: string;
  createdAt: string;
  [key: string]: unknown;
}

const statusTabs = [
  { value: "", label: "Zote" },
  { value: "SCHEDULED", label: "Imepangwa" },
  { value: "IN_PROGRESS", label: "Inaendelea" },
  { value: "COMPLETED", label: "Imekamilika" },
];

export default function GarageJobsPage() {
  const [garage, setGarage] = useState<Garage | null>(null);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingGarage, setIsLoadingGarage] = useState(true);
  const [updatingJobId, setUpdatingJobId] = useState<string | null>(null);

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

  const fetchJobs = useCallback(async () => {
    if (!garage) return;
    setIsLoading(true);
    try {
      const data = await api.garages.getJobs(garage.id, {
        page,
        limit: pageSize,
        status: activeTab || undefined,
      });
      setJobs(data.data);
      setTotalItems(data.meta?.total || data.data.length);
    } catch {
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, [garage, page, activeTab]);

  useEffect(() => {
    if (garage) {
      fetchJobs();
    }
  }, [garage, fetchJobs]);

  useEffect(() => {
    setPage(1);
  }, [activeTab]);

  const handleStatusUpdate = async (job: JobItem, newStatus: string) => {
    if (!garage) return;
    setUpdatingJobId(job.id);
    try {
      await api.garages.updateJobStatus(job.id, newStatus);
      fetchJobs();
    } catch {
      // Error
    } finally {
      setUpdatingJobId(null);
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
        <Briefcase className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna karakana iliyounganishwa</p>
      </div>
    );
  }

  const columns: Column<JobItem>[] = [
    {
      key: "vehicle",
      label: "Gari",
      render: (item) => (
        <div>
          <p className="font-medium text-brown-900">
            {item.vehicleMake} {item.vehicleModel}
          </p>
          {item.vehiclePlate && (
            <p className="text-xs text-brown-500">{item.vehiclePlate}</p>
          )}
        </div>
      ),
    },
    {
      key: "serviceName",
      label: "Huduma",
    },
    {
      key: "mechanicName",
      label: "Fundi",
      render: (item) => (
        <span className="text-brown-700">{item.mechanicName || "-"}</span>
      ),
    },
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: "amount",
      label: "Kiasi",
      render: (item) => (
        <span className="font-medium">
          TZS {(item.amount || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Vitendo",
      render: (item) => {
        const isUpdating = updatingJobId === item.id;
        if (item.status === "SCHEDULED") {
          return (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleStatusUpdate(item, "IN_PROGRESS")}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              Anza
            </Button>
          );
        }
        if (item.status === "IN_PROGRESS") {
          return (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleStatusUpdate(item, "COMPLETED")}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle className="h-3.5 w-3.5" />
              )}
              Maliza
            </Button>
          );
        }
        return <span className="text-xs text-brown-500">-</span>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Kazi
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Simamia kazi zote za karakana yako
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

      {/* Table */}
      <DataTable
        columns={columns}
        data={jobs}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="Hakuna kazi zilizopatikana"
        emptyIcon={<Briefcase className="h-10 w-10" />}
      />
    </div>
  );
}
