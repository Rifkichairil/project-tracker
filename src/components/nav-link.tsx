"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function NavLink({
  href,
  icon: Icon,
  label,
  disabled,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
}) {
  const pathname = usePathname();
  const active = !disabled && (pathname === href || pathname.startsWith(href + "/"));

  if (disabled) {
    return (
      <span
        aria-disabled
        className="flex cursor-not-allowed items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink-muted/60"
      >
        <Icon className="size-4" />
        {label}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
        active
          ? "bg-accent font-medium text-accent-strong"
          : "text-ink-2 hover:bg-well hover:text-ink",
      )}
    >
      <Icon className={cn("size-4", active ? "text-accent-strong" : "text-ink-muted")} />
      {label}
    </Link>
  );
}
