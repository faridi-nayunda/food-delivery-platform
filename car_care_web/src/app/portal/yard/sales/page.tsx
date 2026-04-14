"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { TrendingUp, Loader2 } from "lucide-react";

interface YardItem {
  id: string;
  name: string;
}

interface SoldVehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  plateNumber: string;
  salePrice: number;
  buyerName: string;
  buyerPhone: string;
  soldAt: string;
  [key: string]: unknown;
}

export default function YardSalesPage() {
  const [yard, setYard] = useState<YardItem | null>(null);
  const [sales, setSales] = useState<SoldVehicle[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingYard, setIsLoadingYard] = useState(true);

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

  const fetchSales = useCallback(async () => {
    if (!yard) return;
    setIsLoading(true);
    try {
      const res = await api.yards.getSales(yard.id, { page, limit: pageSize });
      setSales(res.data as SoldVehicle[]);
      setTotalItems(res.meta?.total || 0);
    } catch {
      setSales([]);
    } finally {
      setIsLoading(false);
    }
  }, [yard, page]);

  useEffect(() => { if (yard) fetchSales(); }, [yard, fetchSales]);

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
        <TrendingUp className="h-12 w-12 text-brown-400" />
        <p className="text-sm text-brown-600">Huna yard iliyounganishwa</p>
      </div>
    );
  }

  const columns: Column<SoldVehicle>[] = [
    {
      key: "vehicle",
      label: "Gari",
      sortable: true,
      render: (item) => (
        <div>
          <p className="font-medium text-brown-900">{item.make} {item.model}</p>
          <p className="text-xs text-brown-500">{item.year} &middot; {item.plateNumber}</p>
        </div>
      ),
    },
    {
      key: "salePrice",
      label: "Bei ya Mauzo",
      sortable: true,
      render: (item) => (
        <span className="font-medium text-brown-900">
          TZS {(item.salePrice || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "buyerName",
      label: "Mnunuzi",
      render: (item) => (
        <div>
          <p className="text-brown-900">{item.buyerName || "-"}</p>
          <p className="text-xs text-brown-500">{item.buyerPhone}</p>
        </div>
      ),
    },
    {
      key: "soldAt",
      label: "Tarehe ya Mauzo",
      sortable: true,
      render: (item) =>
        item.soldAt
          ? new Date(item.soldAt).toLocaleDateString("sw-TZ", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">Historia ya Mauzo</h1>
        <p className="mt-1 text-sm text-brown-600">Magari yaliyouzwa kutoka yard yako</p>
      </div>

      <DataTable
        columns={columns}
        data={sales}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="Hakuna mauzo bado"
        emptyIcon={<TrendingUp className="h-10 w-10" />}
      />
    </div>
  );
}
