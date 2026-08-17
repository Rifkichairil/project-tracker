import Link from "next/link";
import { LayoutDashboard } from "lucide-react";

export function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r bg-sidebar md:block">
      <div className="flex h-14 items-center border-b px-4 text-sm font-semibold">
        ds-tracker
      </div>
      <nav className="grid gap-1 p-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium bg-accent text-accent-foreground"
        >
          <LayoutDashboard className="h-4 w-4" />
          Overview
        </Link>
      </nav>
    </aside>
  );
}
