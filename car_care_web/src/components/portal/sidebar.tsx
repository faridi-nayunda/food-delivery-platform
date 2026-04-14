"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  Car,
  LayoutDashboard,
  Users,
  Warehouse,
  ShieldCheck,
  BarChart3,
  Wrench,
  Briefcase,
  UserCheck,
  Package,
  MessageSquare,
  TrendingUp,
  DollarSign,
  Menu,
  X,
  LogOut,
  Fuel,
  ParkingSquare,
  Cog,
  AlertTriangle,
  Star,
  CreditCard,
  CalendarDays,
  Clock,
  User,
  Bell,
  Settings,
  FileCheck,
  CarFront,
  Droplets,
  History,
  LayoutGrid,
  Building2,
  UsersRound,
} from "lucide-react";

interface NavLink {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const roleNavLinks: Record<string, NavLink[]> = {
  ADMIN: [
    { href: "/portal/admin", label: "Dashibodi", icon: <LayoutDashboard className="h-5 w-5" /> },
    { href: "/portal/admin/users", label: "Watumiaji", icon: <Users className="h-5 w-5" /> },
    { href: "/portal/admin/garages", label: "Karakana", icon: <Warehouse className="h-5 w-5" /> },
    { href: "/portal/admin/mechanics", label: "Mafundi", icon: <Wrench className="h-5 w-5" /> },
    { href: "/portal/admin/yards", label: "Yard", icon: <CarFront className="h-5 w-5" /> },
    { href: "/portal/admin/verifications", label: "Uthibitisho", icon: <ShieldCheck className="h-5 w-5" /> },
    { href: "/portal/admin/subscriptions", label: "Usajili", icon: <CreditCard className="h-5 w-5" /> },
    { href: "/portal/admin/analytics", label: "Takwimu", icon: <BarChart3 className="h-5 w-5" /> },
    { href: "/portal/admin/fuel-stations", label: "Vituo vya Mafuta", icon: <Fuel className="h-5 w-5" /> },
    { href: "/portal/admin/parking", label: "Maegesho", icon: <ParkingSquare className="h-5 w-5" /> },
    { href: "/portal/admin/spare-parts", label: "Vipuri", icon: <Cog className="h-5 w-5" /> },
    { href: "/portal/admin/emergencies", label: "Dharura", icon: <AlertTriangle className="h-5 w-5" /> },
    { href: "/portal/admin/reviews", label: "Maoni", icon: <Star className="h-5 w-5" /> },
  ],
  GARAGE_OWNER: [
    { href: "/portal/garage", label: "Dashibodi", icon: <LayoutDashboard className="h-5 w-5" /> },
    { href: "/portal/garage/services", label: "Huduma", icon: <Wrench className="h-5 w-5" /> },
    { href: "/portal/garage/jobs", label: "Kazi", icon: <Briefcase className="h-5 w-5" /> },
    { href: "/portal/garage/customers", label: "Wateja", icon: <UserCheck className="h-5 w-5" /> },
    { href: "/portal/garage/staff", label: "Wafanyakazi", icon: <UsersRound className="h-5 w-5" /> },
    { href: "/portal/garage/branches", label: "Matawi", icon: <Building2 className="h-5 w-5" /> },
    { href: "/portal/garage/revenue", label: "Mapato", icon: <DollarSign className="h-5 w-5" /> },
    { href: "/portal/garage/profile", label: "Wasifu", icon: <Settings className="h-5 w-5" /> },
    { href: "/portal/garage/verification", label: "Uthibitisho", icon: <FileCheck className="h-5 w-5" /> },
  ],
  YARD_OWNER: [
    { href: "/portal/yard", label: "Dashibodi", icon: <LayoutDashboard className="h-5 w-5" /> },
    { href: "/portal/yard/inventory", label: "Magari", icon: <Package className="h-5 w-5" /> },
    { href: "/portal/yard/inquiries", label: "Maombi", icon: <MessageSquare className="h-5 w-5" /> },
    { href: "/portal/yard/sales", label: "Mauzo", icon: <TrendingUp className="h-5 w-5" /> },
    { href: "/portal/yard/parking", label: "Maegesho", icon: <ParkingSquare className="h-5 w-5" /> },
    { href: "/portal/yard/profile", label: "Wasifu", icon: <Settings className="h-5 w-5" /> },
  ],
  MECHANIC: [
    { href: "/portal/mechanic", label: "Dashibodi", icon: <LayoutDashboard className="h-5 w-5" /> },
    { href: "/portal/mechanic/jobs", label: "Kazi", icon: <Briefcase className="h-5 w-5" /> },
    { href: "/portal/mechanic/requests", label: "Maombi", icon: <MessageSquare className="h-5 w-5" /> },
    { href: "/portal/mechanic/schedule", label: "Ratiba", icon: <CalendarDays className="h-5 w-5" /> },
    { href: "/portal/mechanic/earnings", label: "Mapato", icon: <DollarSign className="h-5 w-5" /> },
    { href: "/portal/mechanic/profile", label: "Wasifu", icon: <User className="h-5 w-5" /> },
    { href: "/portal/mechanic/verification", label: "Uthibitisho", icon: <FileCheck className="h-5 w-5" /> },
  ],
  CAR_OWNER: [
    { href: "/portal/owner", label: "Dashibodi", icon: <LayoutDashboard className="h-5 w-5" /> },
    { href: "/portal/owner/vehicles", label: "Magari", icon: <Car className="h-5 w-5" /> },
    { href: "/portal/owner/bookings", label: "Bukini", icon: <CalendarDays className="h-5 w-5" /> },
    { href: "/portal/owner/maintenance", label: "Matengenezo", icon: <Wrench className="h-5 w-5" /> },
    { href: "/portal/owner/fuel-logs", label: "Mafuta", icon: <Droplets className="h-5 w-5" /> },
    { href: "/portal/owner/service-history", label: "Historia", icon: <History className="h-5 w-5" /> },
    { href: "/portal/owner/fleet", label: "Msururu", icon: <LayoutGrid className="h-5 w-5" /> },
    { href: "/portal/owner/notifications", label: "Arifa", icon: <Bell className="h-5 w-5" /> },
    { href: "/portal/owner/settings", label: "Mipangilio", icon: <Settings className="h-5 w-5" /> },
  ],
};

export function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = user ? roleNavLinks[user.role] || [] : [];

  const isActive = (href: string) => {
    if (href === "/portal/admin" || href === "/portal/garage" || href === "/portal/yard" || href === "/portal/mechanic" || href === "/portal/owner") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  const handleLogout = async () => {
    await logout();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-brown-900">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500">
          <Car className="h-6 w-6 text-white" />
        </div>
        <span className="font-heading text-xl font-bold text-white">
          Car Care TZ
        </span>
      </div>

      {/* Navigation */}
      <nav className="mt-2 flex-1 space-y-1 px-3">
        {navLinks.map((link) => {
          const active = isActive(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-gold-500/15 text-gold-500"
                  : "text-cream hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className={active ? "text-gold-500" : "text-brown-500"}>
                {link.icon}
              </span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* User Info + Logout */}
      <div className="border-t border-white/10 p-4">
        {user && (
          <div className="mb-3 px-2">
            <p className="truncate text-sm font-medium text-white">
              {user.name || "Mtumiaji"}
            </p>
            <p className="truncate text-xs text-brown-500">{user.phone}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-cream transition-all duration-200 hover:bg-error/10 hover:text-error"
        >
          <LogOut className="h-5 w-5" />
          Toka
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg bg-brown-900 p-2 text-white shadow-lg lg:hidden"
        aria-label="Fungua menyu"
      >
        <Menu className="h-6 w-6" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-brown-900/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute right-3 top-5 rounded-lg p-1 text-white/70 hover:text-white"
          aria-label="Funga menyu"
        >
          <X className="h-5 w-5" />
        </button>
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-shrink-0 lg:block">
        <div className="fixed inset-y-0 left-0 w-64">
          {sidebarContent}
        </div>
      </aside>
    </>
  );
}
