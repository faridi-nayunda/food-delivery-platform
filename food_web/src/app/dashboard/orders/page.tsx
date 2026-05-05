"use client";

import React, { useEffect, useState } from 'react';
import { client } from '@/lib/graphql-client';
import { OPERATIONS } from '@/lib/operations';
import { useAuth } from '@/lib/auth-context';
import { ClipboardList, Search, Loader2, MoreVertical, Eye } from 'lucide-react';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      loadOrders();
    }
  }, [token]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res: any = await client.request(OPERATIONS.GET_ORDERS, { filtering: {} }, token!);
      if (res.getOrders.data) {
        setOrders(res.getOrders.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = orders.filter(o => o.orderNumber.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Orders</h1>
          <p className="text-neutral-400 mt-1">Monitor and manage platform-wide orders</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by order number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        </div>
      ) : (
        <div className="bg-neutral-950 border border-neutral-800 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-900/50 border-b border-neutral-800">
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Order</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Restaurant</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {filtered.map((order) => (
                <tr key={order.uniqueId} className="hover:bg-neutral-900/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-white">{order.orderNumber}</div>
                    <div className="text-xs text-neutral-500">{new Date(order.createdAt).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-300">
                    {order.customer.firstName} {order.customer.lastName}
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-300">
                    {order.restaurant.name}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                      order.status === 'DELIVERED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                      order.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                      'bg-orange-500/10 text-orange-400 border-orange-500/20'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-white">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 hover:bg-neutral-800 rounded-lg transition-colors">
                      <Eye className="w-4 h-4 text-neutral-400" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="py-12 text-center">
              <ClipboardList className="w-12 h-12 text-neutral-700 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-white">No orders found</h3>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
