"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  CreditCard,
  Package,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  UserCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  dashboardApi,
  getId,
  type ApiNotification,
} from "@/services/dashboardApi";

function iconForType(type: string) {
  switch (type) {
    case "listing-approved":
      return CheckCircle2;
    case "listing-rejected":
    case "seller-rejected":
      return XCircle;
    case "seller-approved":
      return UserCheck;
    case "order-placed":
    case "order-shipped":
    case "order-delivered":
      return Package;
    case "order-cancelled":
      return ShieldAlert;
    case "payment-successful":
    case "payment-received":
      return CreditCard;
    case "price-drop":
      return TrendingDown;
    default:
      return Sparkles;
  }
}

function formatRelativeTime(value: string) {
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return "";
  const diffSeconds = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(then).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
}

export default function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<ApiNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const data = await dashboardApi.getNotifications(20);
      setItems(data.items ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch {
      // Keep the last known state; the bell should never break navigation.
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") {
        void loadNotifications(false);
      }
    };
    const initial = window.setTimeout(refresh, 0);
    const interval = window.setInterval(refresh, 30000);
    const onFocus = () => void loadNotifications(false);
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadNotifications]);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      void loadNotifications(true);
    }
  }

  async function markRead(item: ApiNotification) {
    const id = getId(item);
    if (!id || item.isRead) return;
    setItems((prev) =>
      prev.map((entry) =>
        getId(entry) === id ? { ...entry, isRead: true } : entry
      )
    );
    setUnreadCount((count) => Math.max(0, count - 1));
    try {
      await dashboardApi.markNotificationRead(id);
    } catch {
      void loadNotifications(false);
    }
  }

  async function handleNotificationClick(item: ApiNotification) {
    const id = getId(item);
    if (busyId) return;
    setBusyId(id || null);
    try {
      await markRead(item);
      if (item.link) {
        setOpen(false);
        router.push(item.link);
      }
    } finally {
      setBusyId(null);
    }
  }

  async function markAllRead() {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    try {
      await dashboardApi.markAllNotificationsRead();
      setItems((prev) => prev.map((entry) => ({ ...entry, isRead: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not mark notifications as read."
      );
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          className="relative size-10 rounded-xl border-brand-border bg-white text-brand-brown-dark hover:bg-secondary"
        >
          <Bell aria-hidden="true" className="size-[18px]" />
          {unreadCount > 0 ? (
            <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold leading-5 text-white ring-2 ring-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[min(92vw,24rem)] rounded-2xl border border-brand-border bg-white p-0 shadow-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-brand-border/70 px-4 py-3">
          <div>
            <p className="text-sm font-extrabold text-foreground">
              Notifications
            </p>
            <p className="text-[11px] font-medium text-muted-foreground">
              {unreadCount > 0
                ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
                : "You're all caught up"}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={unreadCount === 0 || markingAll}
            onClick={() => void markAllRead()}
            className="h-8 gap-1.5 rounded-lg px-2.5 text-[11px] font-extrabold text-brand-brown-dark hover:bg-secondary disabled:opacity-45"
          >
            {markingAll ? (
              <Spinner className="size-3.5" />
            ) : (
              <CheckCheck aria-hidden="true" className="size-3.5" />
            )}
            Mark all read
          </Button>
        </div>

        <div className="max-h-[22rem] overflow-y-auto p-1.5">
          {loading && items.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs font-medium text-muted-foreground">
              <Spinner className="size-4" />
              Loading notifications...
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
              <span className="grid size-11 place-items-center rounded-2xl bg-secondary text-brand-brown-dark">
                <BellOff aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-3 text-xs font-extrabold text-foreground">
                No notifications yet
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                Order updates, listing approvals and payment confirmations will
                appear here.
              </p>
            </div>
          ) : (
            <ul className="grid gap-0.5">
              {items.map((item) => {
                const id = getId(item);
                const Icon = iconForType(item.type);
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => void handleNotificationClick(item)}
                      className={cn(
                        "flex w-full cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-secondary/70",
                        !item.isRead && "bg-brand-orange/10"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg",
                          item.isRead
                            ? "bg-secondary text-muted-foreground"
                            : "bg-brand-orange/15 text-brand-brown-dark"
                        )}
                      >
                        {busyId === id ? (
                          <Spinner className="size-3.5" />
                        ) : (
                          <Icon aria-hidden="true" className="size-4" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-xs font-extrabold leading-snug text-foreground">
                            {item.title}
                          </span>
                          {!item.isRead ? (
                            <span
                              aria-label="Unread"
                              className="mt-1 size-2 shrink-0 rounded-full bg-brand-orange"
                            />
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground">
                          {item.message}
                        </span>
                        <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/80">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
