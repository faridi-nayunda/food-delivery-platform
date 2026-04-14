"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Bell, CheckCheck, Loader2 } from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export default function OwnerNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.owner.getNotifications();
      setNotifications(Array.isArray(data.data) ? data.data as NotificationItem[] : []);
    } catch {
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.owner.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
    } catch {
      // Error
    }
  };

  const handleMarkAllRead = async () => {
    setIsMarkingAll(true);
    try {
      await api.owner.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // Error
    } finally {
      setIsMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const typeIcons: Record<string, string> = {
    MAINTENANCE: "bg-warning/10 text-warning",
    BOOKING: "bg-info/10 text-info",
    ALERT: "bg-error/10 text-error",
    GENERAL: "bg-brown-500/10 text-brown-600",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brown-900">
            Arifa
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-error text-xs text-white">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="mt-1 text-sm text-brown-600">Arifa zako zote</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={handleMarkAllRead} disabled={isMarkingAll}>
            {isMarkingAll ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}
            Soma Zote
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-4 shadow-card-default">
              <div className="h-4 w-48 rounded bg-offWhite" />
              <div className="mt-2 h-3 w-72 rounded bg-offWhite" />
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 shadow-card-default">
          <Bell className="h-12 w-12 text-brown-400" />
          <p className="mt-3 text-sm text-brown-600">Hakuna arifa</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && handleMarkAsRead(n.id)}
              className={`cursor-pointer rounded-xl p-4 shadow-card-default transition-all hover:shadow-hover-lift ${
                n.isRead ? "bg-white" : "border-l-4 border-gold-500 bg-gold-500/5"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
                    typeIcons[n.type] || typeIcons.GENERAL
                  }`}
                >
                  <Bell className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-sm ${n.isRead ? "text-brown-700" : "font-semibold text-brown-900"}`}>
                      {n.title}
                    </h3>
                    <span className="flex-shrink-0 text-xs text-brown-500">
                      {new Date(n.createdAt).toLocaleDateString("sw-TZ", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-brown-600">{n.message}</p>
                </div>
                {!n.isRead && (
                  <div className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-gold-500" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
