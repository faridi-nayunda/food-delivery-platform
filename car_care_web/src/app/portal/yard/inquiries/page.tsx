"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { MessageSquare, Send, Loader2 } from "lucide-react";

interface Yard {
  id: string;
  name: string;
}

interface InquiryItem {
  id: string;
  buyerName: string;
  buyerPhone: string;
  vehicleInterest: string;
  message: string;
  status: string;
  createdAt: string;
  response?: string;
  [key: string]: unknown;
}

const statusTabs = [
  { value: "NEW", label: "Mpya" },
  { value: "RESPONDED", label: "Imewasiliana" },
  { value: "CLOSED", label: "Imefungwa" },
];

export default function YardInquiriesPage() {
  const [yard, setYard] = useState<Yard | null>(null);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("NEW");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingYard, setIsLoadingYard] = useState(true);

  // Respond modal
  const [respondModalOpen, setRespondModalOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryItem | null>(null);
  const [responseText, setResponseText] = useState("");
  const [isResponding, setIsResponding] = useState(false);

  const pageSize = 10;

  useEffect(() => {
    async function fetchYard() {
      try {
        const res = await api.yards.getMyYards();
        if (res.data.length > 0) {
          setYard(res.data[0]);
        }
      } catch {
        // No yard
      } finally {
        setIsLoadingYard(false);
      }
    }
    fetchYard();
  }, []);

  const fetchInquiries = useCallback(async () => {
    if (!yard) return;
    setIsLoading(true);
    try {
      const res = await api.yards.getInquiries(yard.id, {
        page,
        limit: pageSize,
        status: activeTab,
      });
      setInquiries(res.data as InquiryItem[]);
      setTotalItems(res.meta?.total || res.data.length);
    } catch {
      setInquiries([]);
    } finally {
      setIsLoading(false);
    }
  }, [yard, page, activeTab]);

  useEffect(() => {
    if (yard) {
      fetchInquiries();
    }
  }, [yard, fetchInquiries]);

  useEffect(() => {
    setPage(1);
  }, [activeTab]);

  const handleRespondClick = (inquiry: InquiryItem) => {
    setSelectedInquiry(inquiry);
    setResponseText("");
    setRespondModalOpen(true);
  };

  const handleRespondConfirm = async () => {
    if (!yard || !selectedInquiry || !responseText.trim()) return;
    setIsResponding(true);
    try {
      await api.yards.respondToInquiry(selectedInquiry.id, responseText);
      setRespondModalOpen(false);
      setSelectedInquiry(null);
      fetchInquiries();
    } catch {
      // Error
    } finally {
      setIsResponding(false);
    }
  };

  if (isLoadingYard) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
      </div>
    );
  }

  if (!yard) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <MessageSquare className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna yard iliyounganishwa</p>
      </div>
    );
  }

  const columns: Column<InquiryItem>[] = [
    {
      key: "buyerName",
      label: "Mnunuzi",
      sortable: true,
      render: (item) => (
        <span className="font-medium text-brown-900">{item.buyerName}</span>
      ),
    },
    {
      key: "buyerPhone",
      label: "Simu",
      render: (item) => (
        <span className="text-brown-700">{item.buyerPhone}</span>
      ),
    },
    {
      key: "vehicleInterest",
      label: "Gari",
      render: (item) => (
        <span className="text-brown-700">
          {item.vehicleInterest || "-"}
        </span>
      ),
    },
    {
      key: "message",
      label: "Ujumbe",
      render: (item) => (
        <span
          className="line-clamp-2 max-w-[200px] text-brown-600"
          title={item.message}
        >
          {item.message || "-"}
        </span>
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
        item.status === "NEW" ? (
          <button
            onClick={() => handleRespondClick(item)}
            className="flex items-center gap-1 rounded-lg bg-gold-500/10 px-3 py-1.5 text-xs font-medium text-gold-500 transition-colors hover:bg-gold-500/20"
          >
            <Send className="h-3.5 w-3.5" />
            Jibu
          </button>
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
          Maombi ya Wanunuzi
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Simamia maombi na maswali kutoka kwa wanunuzi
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
        data={inquiries}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="Hakuna maombi"
        emptyIcon={<MessageSquare className="h-10 w-10" />}
      />

      {/* Respond Modal */}
      <Modal
        isOpen={respondModalOpen}
        onClose={() => setRespondModalOpen(false)}
        title="Jibu Ombi"
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setRespondModalOpen(false)}
            >
              Ghairi
            </Button>
            <Button
              size="sm"
              onClick={handleRespondConfirm}
              disabled={isResponding || !responseText.trim()}
            >
              {isResponding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Tuma
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {selectedInquiry && (
            <div className="rounded-lg bg-cream p-4">
              <p className="text-xs font-medium text-brown-500">
                Ujumbe wa {selectedInquiry.buyerName}:
              </p>
              <p className="mt-1 text-sm text-brown-900">
                {selectedInquiry.message}
              </p>
              {selectedInquiry.vehicleInterest && (
                <p className="mt-2 text-xs text-brown-600">
                  Gari: {selectedInquiry.vehicleInterest}
                </p>
              )}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">
              Jibu lako
            </label>
            <textarea
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Andika jibu lako hapa..."
              rows={4}
              className="w-full rounded-lg border border-offWhite bg-cream px-4 py-3 text-sm text-brown-900 placeholder-brown-500 transition-colors focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
