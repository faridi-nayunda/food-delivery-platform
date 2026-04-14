"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { DataTable, Column } from "@/components/portal/data-table";
import { StatusBadge } from "@/components/portal/status-badge";
import { Users } from "lucide-react";

interface UserItem {
  id: string;
  name: string | null;
  phone: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
  [key: string]: unknown;
}

const roleFilterOptions = [
  { value: "", label: "Jukumu Zote" },
  { value: "ADMIN", label: "Msimamizi" },
  { value: "GARAGE_OWNER", label: "Mmiliki wa Karakana" },
  { value: "YARD_OWNER", label: "Mmiliki wa Yard" },
  { value: "MECHANIC", label: "Fundi" },
  { value: "CUSTOMER", label: "Mteja" },
];

export default function UsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const pageSize = 10;

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.admin.getUsers({
        page,
        limit: pageSize,
        search: search || undefined,
        role: roleFilter || undefined,
      });
      setUsers(data.data);
      setTotalItems(data.meta?.total || data.data.length);
    } catch {
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter]);

  const columns: Column<UserItem>[] = [
    {
      key: "name",
      label: "Jina",
      sortable: true,
      render: (item) => (
        <span className="font-medium text-brown-900">
          {item.name || "-"}
        </span>
      ),
    },
    {
      key: "phone",
      label: "Simu",
      render: (item) => (
        <span className="text-brown-700">{item.phone}</span>
      ),
    },
    {
      key: "role",
      label: "Jukumu",
      render: (item) => <StatusBadge status={item.role} />,
    },
    {
      key: "isVerified",
      label: "Imethibitishwa",
      render: (item) => (
        <StatusBadge status={String(item.isVerified)} />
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
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-brown-900">
          Usimamizi wa Watumiaji
        </h1>
        <p className="mt-1 text-sm text-brown-600">
          Angalia na simamia watumiaji wote wa mfumo
        </p>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={users}
        totalItems={totalItems}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tafuta kwa jina au simu..."
        isLoading={isLoading}
        emptyMessage="Hakuna watumiaji waliopatikana"
        emptyIcon={<Users className="h-10 w-10" />}
        headerActions={
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-lg border border-offWhite bg-cream px-3 py-2 text-sm text-brown-900 transition-colors focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
          >
            {roleFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        }
      />
    </div>
  );
}
