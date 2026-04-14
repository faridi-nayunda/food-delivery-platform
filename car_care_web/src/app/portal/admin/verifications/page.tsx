"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Check, X, Loader2 } from "lucide-react";

interface VerificationItem {
  id: string;
  requesterName: string;
  requesterPhone?: string;
  type: string;
  status: string;
  createdAt: string;
  documents?: string[];
  notes?: string;
  [key: string]: unknown;
}

const statusTabs = [
  { value: "PENDING", label: "Inasubiri" },
  { value: "APPROVED", label: "Imekubaliwa" },
  { value: "REJECTED", label: "Imekataliwa" },
];

export default function VerificationsPage() {
  const [verifications, setVerifications] = useState<VerificationItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("PENDING");
  const [isLoading, setIsLoading] = useState(true);

  // Rejection modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<VerificationItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isActioning, setIsActioning] = useState(false);

  const pageSize = 10;

  const fetchVerifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getVerifications({
        page,
        limit: pageSize,
        status: activeTab,
      });
      setVerifications(data.data);
      setTotalItems(data.meta?.total || data.data.length);
    } catch {
      setVerifications([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, activeTab]);

  useEffect(() => {
    fetchVerifications();
  }, [fetchVerifications]);

  useEffect(() => {
    setPage(1);
  }, [activeTab]);

  const handleApprove = async (item: VerificationItem) => {
    setIsActioning(true);
    try {
      await api.admin.approveVerification(item.id);
      fetchVerifications();
    } catch {
      // Error handling
    } finally {
      setIsActioning(false);
    }
  };

  const handleRejectClick = (item: VerificationItem) => {
    setSelectedItem(item);
    setRejectionReason("");
    setRejectModalOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedItem) return;
    setIsActioning(true);
    try {
      await api.admin.rejectVerification(selectedItem.id, rejectionReason);
      setRejectModalOpen(false);
      setSelectedItem(null);
      fetchVerifications();
    } catch {
      // Error handling
    } finally {
      setIsActioning(false);
    }
  };

  const columns: Column<VerificationItem>[] = [
    {
      key: "requesterName",
      label: "Mwombaji",
      sortable: true,
      render: (item) => (
        <div>
          <p className="font-medium text-brown-900">{item.requesterName}</p>
          {item.requesterPhone && (
            <p className="text-xs text-brown-500">{item.requesterPhone}</p>
          )}
        </div>
      ),
    },
    {
      key: "type",
      label: "Aina",
      render: (item) => (
        <span className="text-brown-700">{item.type}</span>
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
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: "actions",
      label: "Vitendo",
      render: (item) =>
        item.status === "PENDING" ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleApprove(item)}
              disabled={isActioning}
              className="flex items-center gap-1 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success transition-colors hover:bg-success/20 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              Kubali
            </button>
            <button
              onClick={() => handleRejectClick(item)}
              disabled={isActioning}
              className="flex items-center gap-1 rounded-lg bg-error/10 px-3 py-1.5 text-xs font-medium text-error transition-colors hover:bg-error/20 disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" />
              Kataa
            </button>
          </div>
        ) : (
          <span className="text-xs text-brown-500">-</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Maombi ya Uthibitisho
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Simamia maombi ya uthibitisho wa karakana na mafundi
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
        data={verifications}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="Hakuna maombi ya uthibitisho"
        emptyIcon={<ShieldCheck className="h-10 w-10" />}
      />

      {/* Rejection Reason Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Sababu ya Kukataa"
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setRejectModalOpen(false)}
            >
              Ghairi
            </Button>
            <Button
              size="sm"
              onClick={handleRejectConfirm}
              disabled={isActioning || !rejectionReason.trim()}
              className="bg-error hover:bg-error/90"
            >
              {isActioning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Kataa
            </Button>
          </>
        }
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-brown-900">
            Sababu ya kukataa ombi hili
          </label>
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Andika sababu hapa..."
            rows={4}
            className="w-full rounded-lg border border-offWhite bg-cream px-4 py-3 text-sm text-brown-900 placeholder-brown-500 transition-colors focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
          />
        </div>
      </Modal>
    </div>
  );
}
