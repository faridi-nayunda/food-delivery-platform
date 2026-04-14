"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Loader2 } from "lucide-react";

interface BookingItem {
  id: string;
  garageName: string;
  serviceName: string;
  vehicleInfo: string;
  status: string;
  scheduledDate: string;
  totalAmount: number;
  notes: string;
  [key: string]: unknown;
}

const statusTabs = [
  { value: "", label: "Zote" },
  { value: "UPCOMING", label: "Zijazo" },
  { value: "COMPLETED", label: "Zilizopita" },
  { value: "CANCELLED", label: "Zilizositishwa" },
];

export default function OwnerBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancellingItem, setCancellingItem] = useState<BookingItem | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const pageSize = 10;

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number | undefined> = { page, limit: pageSize };
      if (activeTab) params.status = activeTab;
      const data = await api.owner.getBookings(params);
      const items = data.data;
      setBookings(Array.isArray(items) ? items as BookingItem[] : []);
      setTotalItems(data.meta?.total || 0);
    } catch {
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, activeTab]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);
  useEffect(() => { setPage(1); }, [activeTab]);

  const handleCancelClick = (item: BookingItem) => {
    setCancellingItem(item);
    setCancelModalOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!cancellingItem) return;
    setIsCancelling(true);
    try {
      await api.owner.cancelBooking(cancellingItem.id);
      setCancelModalOpen(false);
      setCancellingItem(null);
      fetchBookings();
    } catch {
      // Error
    } finally {
      setIsCancelling(false);
    }
  };

  const columns: Column<BookingItem>[] = [
    {
      key: "garageName",
      label: "Karakana",
      sortable: true,
      render: (item) => <span className="font-medium text-brown-900">{item.garageName}</span>,
    },
    {
      key: "serviceName",
      label: "Huduma",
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
        new Date(item.scheduledDate).toLocaleDateString("sw-TZ", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
    {
      key: "totalAmount",
      label: "Kiasi",
      render: (item) => <span>TZS {(item.totalAmount || 0).toLocaleString()}</span>,
    },
    {
      key: "actions",
      label: "Vitendo",
      render: (item) =>
        item.status === "UPCOMING" || item.status === "CONFIRMED" || item.status === "SCHEDULED" ? (
          <button
            onClick={() => handleCancelClick(item)}
            className="rounded-lg bg-error/10 px-3 py-1.5 text-xs font-medium text-error transition-colors hover:bg-error/20"
          >
            Sitisha
          </button>
        ) : (
          <span className="text-xs text-brown-500">-</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">Bukini Zangu</h1>
        <p className="mt-1 text-sm text-brown-600">Angalia na simamia bukini zako</p>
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
        data={bookings}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="Hakuna bukini"
        emptyIcon={<CalendarCheck className="h-10 w-10" />}
      />

      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Sitisha Bukini"
        size="sm"
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setCancelModalOpen(false)}>Ghairi</Button>
            <Button size="sm" onClick={handleCancelConfirm} disabled={isCancelling} className="bg-error hover:bg-error/90">
              {isCancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Sitisha
            </Button>
          </>
        }
      >
        <p className="text-sm text-brown-700">
          Una uhakika unataka kusitisha bukini hii? Kitendo hiki hakiwezi kutenduliwa.
        </p>
      </Modal>
    </div>
  );
}
