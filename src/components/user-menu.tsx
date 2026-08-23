"use client";

import { useEffect, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { initialsOf } from "@/lib/member-display";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type SessionUser = { name?: string | null; email?: string | null } | null;

export function UserMenu() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser>(null);

  useEffect(() => {
    authClient.getSession().then(({ data }) => setUser(data?.user ?? null));
  }, []);

  const name = user?.name ?? "…";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left outline-none hover:bg-well">
        <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-sage-soft text-xs font-medium text-sage">
          {user ? initialsOf(name) : "…"}
        </span>
        <span className="grid min-w-0 flex-1">
          <span className="truncate text-[13.5px] text-ink">{name}</span>
          <span className="truncate font-mono text-[11.5px] text-ink-muted">{user?.email ?? ""}</span>
        </span>
        <ChevronDown className="size-[15px] shrink-0 text-ink-muted" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-56">
        <DropdownMenuItem
          onClick={() => authClient.signOut().then(() => router.push("/sign-in"))}
          className="gap-2 text-danger"
        >
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
