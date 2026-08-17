"use client";

import {
  Bell,
  Briefcase,
  CalendarCheck,
  ChartColumn,
  FileText,
  Folder,
  IdCard,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { NavLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";

const MENU = [
  { href: "/dashboard", icon: CalendarCheck, label: "Time sheets" },
  { href: "/projects", icon: Folder, label: "Projects" },
  { href: "#", icon: ChartColumn, label: "Reports", disabled: true },
  { href: "#", icon: Users, label: "Team", disabled: true },
];
const WORKSPACE = [
  { href: "#", icon: Briefcase, label: "Clients", disabled: true },
  { href: "#", icon: FileText, label: "Invoices", disabled: true },
];
const ADMIN = [{ href: "/employees", icon: IdCard, label: "Employees" }];

function Section({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1">
      <span className="px-3 pt-3 pb-1 font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">
        {caption}
      </span>
      {children}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh bg-bg">
      <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-surface">
        <div className="px-4 py-4">
          <Brand />
        </div>
        <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 pb-4">
          <Section caption="Menu">
            {MENU.map((item) => (
              <NavLink key={item.label} {...item} />
            ))}
          </Section>
          <Section caption="Workspace">
            {WORKSPACE.map((item) => (
              <NavLink key={item.label} {...item} />
            ))}
          </Section>
          <Section caption="Admin">
            {ADMIN.map((item) => (
              <NavLink key={item.label} {...item} />
            ))}
          </Section>
          <div className="mt-auto">
            <NavLink href="#" icon={Settings} label="Settings" disabled />
          </div>
        </nav>
        <div className="grid gap-2 border-t border-line px-3 py-3">
          <UserMenu />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-6">
          <div className="flex h-10 w-80 items-center gap-2.5 rounded-md bg-well px-3">
            <Search className="size-4 shrink-0 text-ink-muted" />
            <input
              aria-label="Search entries"
              placeholder="Search entries…"
              className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
            />
          </div>
          <div className="flex-1" />
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex size-10 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-well hover:text-ink"
          >
            <Bell className="size-[18px]" />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-accent-strong" />
          </button>
          <ThemeToggle />
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
