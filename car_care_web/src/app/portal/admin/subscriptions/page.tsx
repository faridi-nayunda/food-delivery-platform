"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { CreditCard, Plus, Loader2 } from "lucide-react";

interface PlanItem {
  id: string;
  name: string;
  price: number;
  duration: number;
  features: string[];
  isActive: boolean;
  [key: string]: unknown;
}

interface SubscriptionItem {
  id: string;
  user: { name: string | null; phone: string };
  plan: { name: string };
  status: string;
  startDate: string;
  endDate: string;
  [key: string]: unknown;
}

const emptyPlanForm = {
  name: "",
  price: 0,
  duration: 30,
  features: "",
};

export default function AdminSubscriptionsPage() {
  const [activeTab, setActiveTab] = useState<"plans" | "active">("plans");
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [totalSubs, setTotalSubs] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyPlanForm);
  const [isSaving, setIsSaving] = useState(false);

  const pageSize = 10;

  const fetchPlans = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getPlans();
      setPlans(data.data);
    } catch {
      setPlans([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchSubscriptions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getSubscriptions({ page, limit: pageSize });
      setSubscriptions(data.data);
      setTotalSubs(data.meta?.total || 0);
    } catch {
      setSubscriptions([]);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (activeTab === "plans") fetchPlans();
    else fetchSubscriptions();
  }, [activeTab, fetchPlans, fetchSubscriptions]);

  useEffect(() => {
    setPage(1);
  }, [activeTab]);

  const handleCreatePlan = async () => {
    setIsSaving(true);
    try {
      await api.admin.createPlan({
        name: form.name,
        price: Number(form.price),
        duration: Number(form.duration),
        features: form.features.split(",").map((f) => f.trim()).filter(Boolean),
      });
      setModalOpen(false);
      setForm(emptyPlanForm);
      fetchPlans();
    } catch {
      // Error
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { value: "plans" as const, label: "Mipango" },
    { value: "active" as const, label: "Usajili Hai" },
  ];

  const planColumns: Column<PlanItem>[] = [
    {
      key: "name",
      label: "Jina",
      sortable: true,
      render: (item) => <span className="font-medium text-brown-900">{item.name}</span>,
    },
    {
      key: "price",
      label: "Bei",
      sortable: true,
      render: (item) => <span>TZS {item.price.toLocaleString()}</span>,
    },
    {
      key: "duration",
      label: "Muda (siku)",
      render: (item) => <span>{item.duration}</span>,
    },
    {
      key: "features",
      label: "Vipengele",
      render: (item) => (
        <div className="flex flex-wrap gap-1">
          {(item.features || []).slice(0, 2).map((f) => (
            <span key={f} className="rounded-full bg-cream px-2 py-0.5 text-xs text-brown-600">
              {f}
            </span>
          ))}
          {(item.features || []).length > 2 && (
            <span className="text-xs text-brown-500">+{item.features.length - 2}</span>
          )}
        </div>
      ),
    },
    {
      key: "isActive",
      label: "Hali",
      render: (item) => <StatusBadge status={item.isActive ? "ACTIVE" : "INACTIVE"} />,
    },
  ];

  const subColumns: Column<SubscriptionItem>[] = [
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
      key: "plan",
      label: "Mpango",
      render: (item) => <span>{item.plan?.name}</span>,
    },
    {
      key: "status",
      label: "Hali",
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: "startDate",
      label: "Kuanzia",
      render: (item) =>
        new Date(item.startDate).toLocaleDateString("sw-TZ", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
    {
      key: "endDate",
      label: "Hadi",
      render: (item) =>
        new Date(item.endDate).toLocaleDateString("sw-TZ", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">
            Usimamizi wa Usajili
          </h1>
          <p className="mt-1 text-sm text-brown-600">
            Simamia mipango na usajili wa watumiaji
          </p>
        </div>
        {activeTab === "plans" && (
          <Button onClick={() => { setForm(emptyPlanForm); setModalOpen(true); }}>
            <Plus className="h-4 w-4" />
            Mpango Mpya
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-white p-1 shadow-card-default">
        {tabs.map((tab) => (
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

      {activeTab === "plans" ? (
        <DataTable
          columns={planColumns}
          data={plans}
          isLoading={isLoading}
          emptyMessage="Hakuna mipango bado"
          emptyIcon={<CreditCard className="h-10 w-10" />}
        />
      ) : (
        <DataTable
          columns={subColumns}
          data={subscriptions}
          totalItems={totalSubs}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          isLoading={isLoading}
          emptyMessage="Hakuna usajili hai"
          emptyIcon={<CreditCard className="h-10 w-10" />}
        />
      )}

      {/* Create Plan Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Unda Mpango Mpya"
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              Ghairi
            </Button>
            <Button size="sm" onClick={handleCreatePlan} disabled={isSaving || !form.name.trim()}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Unda
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">Jina la Mpango</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="k.m. Basic, Premium"
              className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Bei (TZS)</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                min={0}
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brown-900">Muda (siku)</label>
              <input
                type="number"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                min={1}
                className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brown-900">
              Vipengele (tenganisha kwa koma)
            </label>
            <textarea
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              placeholder="k.m. Bukini zisizo na kikomo, Msaada wa dharura"
              rows={3}
              className="w-full rounded-lg border border-offWhite bg-cream px-4 py-2.5 text-sm text-brown-900 placeholder-brown-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
