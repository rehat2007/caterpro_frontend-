"use client";

import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { apiGet, apiPatch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/types";

interface NotificationsResponse {
  items: NotificationItem[];
  unreadCount: number;
}

/**
 * Header bell with unread badge and a popover list.
 * Polls every 45 seconds (no WebSockets needed at this scale).
 */
export function NotificationBell() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiGet<NotificationsResponse>("/notifications").then((res) => res.data),
    refetchInterval: 45_000,
    staleTime: 15_000,
  });

  const items = data?.items ?? [];
  const unread = data?.unreadCount ?? 0;

  async function handleOpen(item: NotificationItem) {
    if (!item.isRead) {
      try {
        await apiPatch(`/notifications/${item._id}/read`);
      } catch {
        // Non-critical — navigation still happens.
      }
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
    if (item.link) router.push(item.link);
  }

  async function markAllRead() {
    try {
      await apiPatch("/notifications/read-all");
    } catch {
      // ignore
    }
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="size-5" />
          {unread > 0 ? (
            <span className="absolute top-0 right-0 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-paprika px-1 text-[10px] leading-none font-semibold text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[340px] max-w-[92vw] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          {unread > 0 ? (
            <button
              type="button"
              onClick={markAllRead}
              className="flex items-center gap-1 text-xs font-medium text-paprika hover:underline"
            >
              <CheckCheck className="size-3.5" /> Mark all read
            </button>
          ) : null}
        </div>

        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <Bell className="size-6 text-muted-foreground/60" />
              <p className="text-sm text-muted-foreground">No notifications yet.</p>
              <p className="text-xs text-muted-foreground">
                Booking updates and payment alerts will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item._id}>
                  <button
                    type="button"
                    onClick={() => handleOpen(item)}
                    className={cn(
                      "flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-muted/70",
                      !item.isRead && "bg-accent/40"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        item.isRead ? "bg-transparent" : "bg-paprika"
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{item.title}</span>
                      {item.message ? (
                        <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
                          {item.message}
                        </span>
                      ) : null}
                      <span className="mt-1 block text-[11px] text-muted-foreground">
                        {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
