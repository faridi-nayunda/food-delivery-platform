"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { LayoutDashboard, Store, ClipboardList, Users, LogOut, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, hasPermission } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-neutral-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  const navItems = [
    { label: 'Overview', icon: LayoutDashboard, href: '/dashboard', show: true },
    { label: 'Restaurants', icon: Store, href: '/dashboard/restaurants', show: hasPermission('can_view_restaurants') },
    { label: 'Orders', icon: ClipboardList, href: '/dashboard/orders', show: hasPermission('can_view_orders') },
    { label: 'Users', icon: Users, href: '/dashboard/users', show: hasPermission('can_view_users') },
  ].filter(item => item.show);

  return (
    <div className="min-h-screen bg-neutral-900 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-neutral-950 border-r border-neutral-800 flex flex-col">
        <div className="h-20 flex items-center px-8 border-b border-neutral-800">
          <div className="font-bold text-xl text-white tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center text-sm shadow-lg shadow-orange-500/20">FD</span>
            FoodDash
          </div>
        </div>
        
        <div className="p-4 flex-1">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-4 px-4">Menu</p>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link 
                key={item.label} 
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-xl transition-colors"
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-neutral-800">
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center overflow-hidden">
              <img src={user.photo || '/profiles/default.png'} alt={user.firstName} className="w-full h-full object-cover opacity-50" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-neutral-500 truncate">{user.profileType}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-neutral-900">
        {children}
      </main>
    </div>
  );
}
