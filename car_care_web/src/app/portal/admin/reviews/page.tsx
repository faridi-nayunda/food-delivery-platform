"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { Modal } from "@/components/portal/modal";
import { Button } from "@/components/ui/button";
import { Star, Trash2, Loader2 } from "lucide-react";

interface ReviewItem {
  id: string;
  user: { name: string | null; phone: string };
  targetType: string;
  targetName: string;
  rating: number;
  comment: string;
  createdAt: string;
  [key: string]: unknown;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<ReviewItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const pageSize = 10;

  const fetchReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getReviews({ page, limit: pageSize, search: search || undefined });
      setReviews(data.data);
      setTotalItems(data.meta?.total || 0);
    } catch {
      setReviews([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);
  useEffect(() => { setPage(1); }, [search]);

  const handleDeleteClick = (item: ReviewItem) => {
    setDeletingItem(item);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      await api.admin.deleteReview(deletingItem.id);
      setDeleteModalOpen(false);
      setDeletingItem(null);
      fetchReviews();
    } catch {
      // Error
    } finally {
      setIsDeleting(false);
    }
  };

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < rating ? "fill-gold-500 text-gold-500" : "text-offWhite"
          }`}
        />
      ))}
      <span className="ml-1 text-xs text-brown-600">{rating}</span>
    </div>
  );

  const columns: Column<ReviewItem>[] = [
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
      key: "targetName",
      label: "Kwa",
      render: (item) => (
        <div>
          <p className="font-medium text-brown-700">{item.targetName}</p>
          <p className="text-xs text-brown-500">{item.targetType}</p>
        </div>
      ),
    },
    {
      key: "rating",
      label: "Ukadiriaji",
      sortable: true,
      render: (item) => renderStars(item.rating),
    },
    {
      key: "comment",
      label: "Maoni",
      render: (item) => (
        <p className="max-w-[200px] truncate text-sm text-brown-700">
          {item.comment || "-"}
        </p>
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
      key: "actions",
      label: "Vitendo",
      render: (item) => (
        <button
          onClick={() => handleDeleteClick(item)}
          className="flex items-center gap-1 rounded-lg bg-error/10 px-3 py-1.5 text-xs font-medium text-error transition-colors hover:bg-error/20"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Futa
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Maoni ya Watumiaji
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Angalia na simamia maoni yote ya watumiaji
        </p>
      </div>

      <DataTable
        columns={columns}
        data={reviews}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tafuta maoni..."
        isLoading={isLoading}
        emptyMessage="Hakuna maoni bado"
        emptyIcon={<Star className="h-10 w-10" />}
      />

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Futa Maoni"
        size="sm"
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDeleteModalOpen(false)}>
              Ghairi
            </Button>
            <Button
              size="sm"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-error hover:bg-error/90"
            >
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Futa
            </Button>
          </>
        }
      >
        <p className="text-sm text-brown-700">
          Una uhakika unataka kufuta maoni haya? Kitendo hiki hakiwezi kutenduliwa.
        </p>
      </Modal>
    </div>
  );
}
