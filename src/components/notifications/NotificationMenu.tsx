import React, { useEffect, useState } from "react";
import { Bell, Check, Sparkles, Shield, Wrench, CreditCard } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  fetchNotifications,
  markNotificationReadApi,
  type ApiNotification,
} from "@/lib/api-client";
import { useAuth } from "@/hooks/useAuth";

export function NotificationMenu() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications().then(setNotifications).catch(() => {});
    }
  }, [user]);

  if (!user) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkRead = (id: number) => {
    markNotificationReadApi(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "KYC":
        return <Shield className="size-3.5 text-accent" />;
      case "PAYMENT":
        return <CreditCard className="size-3.5 text-emerald-600" />;
      default:
        return <Wrench className="size-3.5 text-primary" />;
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative size-8">
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex size-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full size-2 bg-primary"></span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 shadow-xl border-border bg-card">
        <div className="flex items-center justify-between p-3.5 border-b bg-muted/30">
          <div className="font-semibold text-xs text-foreground flex items-center gap-1.5">
            <Bell className="size-3.5 text-primary" /> Notifications ({unreadCount} new)
          </div>
          {unreadCount > 0 && (
            <button
              onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))}
              className="text-[11px] text-primary font-bold hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>

        <div className="max-h-72 overflow-y-auto divide-y divide-border">
          {notifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">No new notifications</div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleMarkRead(n.id)}
                className={`p-3 text-xs transition-colors hover:bg-muted/40 cursor-pointer ${
                  !n.isRead ? "bg-primary/5 font-medium" : "opacity-80"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="size-7 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    {getIcon(n.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground text-xs">{n.title}</span>
                      {!n.isRead && <span className="size-1.5 rounded-full bg-primary" />}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-2 border-t text-center bg-muted/20">
          <Link
            to={user.role === "LABOUR" ? "/labour" : user.role === "ADMIN" ? ("/admin" as any) : ("/bookings" as any)}
            onClick={() => setOpen(false)}
            className="text-[11px] text-primary hover:underline font-bold block py-1"
          >
            {user.role === "LABOUR" ? "Open Worker Desk" : user.role === "ADMIN" ? "Open Super Admin Desk" : "View My Bookings"} &rarr;
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
