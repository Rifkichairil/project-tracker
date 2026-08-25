"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Notif {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  read: boolean;
  createdAt: string;
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const d = Math.floor(hr / 24);
  return `${d}d ago`;
}

export function NotificationBell() {
  const router = useRouter();
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const fetched = useRef(false);

  const fetchNotifs = useCallback(async () => {
    try {
      const { data: session } = await authClient.getSession();
      if (!session) return;
      const r = await fetch("/api/notifications");
      if (!r.ok) return;
      const data = (await r.json()) as { notifications: Notif[]; unreadCount: number };
      setNotifs(data.notifications);
      setUnread(data.unreadCount);
    } catch {
      // silent — will retry next interval
    }
  }, []);

  // Fetch on mount + every 10s
  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    fetchNotifs();
    const id = setInterval(fetchNotifs, 10_000);
    return () => clearInterval(id);
  }, [fetchNotifs]);

  async function markRead(id: string) {
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnread((prev) => Math.max(0, prev - 1));
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  }

  async function markAllRead() {
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
  }

  function handleClick(n: Notif) {
    if (!n.read) markRead(n.id);
    if (n.href) router.push(n.href);
    setOpen(false);
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        aria-label="Notifications"
        className="relative flex size-10 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-well hover:text-ink outline-none"
      >
        <Bell className="size-[18px]" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-accent-strong px-1 text-[10px] font-bold text-white">
            {unread >= 100 ? "99+" : unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-80">
        <div className="flex items-center justify-between px-2 py-1.5">
          <span className="text-sm font-medium text-ink">Notifications</span>
          {unread > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1 text-[12px] text-accent-strong hover:underline"
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </button>
          )}
        </div>
        <DropdownMenuSeparator />
        {notifs.length === 0 && (
          <div className="px-3 py-6 text-center text-[13px] text-ink-muted">
            No notifications yet
          </div>
        )}
        {notifs.map((n) => (
          <DropdownMenuItem
            key={n.id}
            onClick={() => handleClick(n)}
            className="grid gap-0.5 px-2.5 py-2 cursor-pointer"
          >
            <div className="flex items-start gap-2">
              {!n.read && (
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent-strong" />
              )}
              <div className="grid min-w-0 flex-1 gap-0.5">
                <span className={`text-[13px] leading-snug ${n.read ? "text-ink-2" : "font-medium text-ink"}`}>
                  {n.title}
                </span>
                {n.body && (
                  <span className="truncate text-[12px] text-ink-muted">{n.body}</span>
                )}
                <span className="font-mono text-[10.5px] text-ink-muted">
                  {relativeTime(n.createdAt)}
                </span>
              </div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
