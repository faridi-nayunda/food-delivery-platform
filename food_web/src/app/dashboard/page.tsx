"use client";

import React, { useEffect, useState } from 'react';
import { client } from '@/lib/graphql-client';
import { OPERATIONS } from '@/lib/operations';
import { useAuth } from '@/lib/auth-context';
import { TrendingUp, DollarSign, ShoppingBag, Store, Users, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DashboardOverview() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      loadAnalytics();
    }
  }, [token]);

  const loadAnalytics = async () => {
    try {
      const res: any = await client.request(OPERATIONS.GET_DASHBOARD_ANALYTICS, { useCache: true }, token!);
      setData(res.getDashboardAnalytics.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  const stats = data?.stats || {};
  const chartData = data?.revenueChart || [];

  const statCards = [
    { label: 'Total Revenue', value: `$${stats.totalRevenue?.toFixed(2) || '0.00'}`, icon: DollarSign, trend: '+12.5%' },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: ShoppingBag, trend: '+5.2%' },
    { label: 'Active Restaurants', value: stats.activeRestaurants || 0, icon: Store, trend: '+2' },
    { label: 'Active Couriers', value: stats.activeCouriers || 0, icon: Users, trend: '+4' },
  ];

  return (
    <div className="p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">Overview</h1>
        <p className="text-neutral-400 mt-1">Platform analytics and telemetry</p>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-neutral-950 border border-neutral-800 rounded-2xl p-6 relative overflow-hidden group hover:border-neutral-700 transition-colors">
            <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-gradient-to-br from-orange-500/10 to-rose-600/10 rounded-full blur-2xl group-hover:bg-orange-500/20 transition-all" />
            
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800">
                <stat.icon className="w-5 h-5 text-orange-400" />
              </div>
              <span className="flex items-center text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-lg">
                <TrendingUp className="w-3 h-3 mr-1" />
                {stat.trend}
              </span>
            </div>
            
            <div>
              <h3 className="text-neutral-400 text-sm font-medium">{stat.label}</h3>
              <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts & Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-neutral-950 border border-neutral-800 rounded-2xl p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white">Revenue Overview</h3>
            <p className="text-sm text-neutral-400">Last 30 days performance</p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#525252" 
                  fontSize={12} 
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => val.split('-').slice(1).join('/')}
                />
                <YAxis 
                  stroke="#525252" 
                  fontSize={12} 
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#f97316' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-6">Order Status</h3>
          <div className="flex-1 flex flex-col justify-center space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-neutral-400">Pending</span>
                <span className="text-white font-medium">{stats.pendingOrders || 0}</span>
              </div>
              <div className="w-full bg-neutral-900 rounded-full h-2">
                <div className="bg-amber-500 h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-neutral-400">Delivered</span>
                <span className="text-white font-medium">{stats.deliveredOrders || 0}</span>
              </div>
              <div className="w-full bg-neutral-900 rounded-full h-2">
                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
