"use client";

import { useMemo, useState } from "react";
import { ArrowDownAZ, ArrowUpAZ, Check, ChevronDown, Download, Plus, Search } from "lucide-react";
import { teamMembers } from "@/data/team";
import { ROLES, MEMBER_STATUSES } from "@/types";
import type { Member, Role, MemberStatus } from "@/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { TeamTable } from "./team-table";
import { NewMemberDialog } from "./new-member-dialog";
import { EditMemberDialog } from "./edit-member-dialog";
import { DeleteMemberDialog } from "./delete-member-dialog";
import { InviteSentDialog } from "./invite-sent-dialog";

export function TeamView() {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | null>(null);
  const [statusFilter, setStatusFilter] = useState<MemberStatus | null>(null);
  const [sortKey, setSortKey] = useState<"name" | "role" | "status">("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [newOpen, setNewOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState<Member | null>(null);
  const [invite, setInvite] = useState<{ open: boolean; name: string; email: string }>({
    open: false,
    name: "",
    email: "",
  });

  const visible = useMemo(() => {
    const filtered = teamMembers.filter((m) => {
      const q = query.trim().toLowerCase();
      if (q && !m.name.toLowerCase().includes(q) && !m.email.toLowerCase().includes(q) && !m.role.toLowerCase().includes(q)) return false;
      if (roleFilter && m.role !== roleFilter) return false;
      if (statusFilter && m.status !== statusFilter) return false;
      return true;
    });
    return [...filtered].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey]);
      return sortAsc ? cmp : -cmp;
    });
  }, [query, roleFilter, statusFilter, sortKey, sortAsc]);

  const sortLabel = sortKey === "name" ? "Name" : sortKey === "role" ? "Role" : "Status";
  const sortIcon = sortAsc ? <ArrowDownAZ className="size-[13px] text-ink-2" /> : <ArrowUpAZ className="size-[13px] text-ink-2" />;

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Team"
        subtitle="Manage your team — roles control what each member can access."
        actions={
          <>
            <Button variant="secondary" className="h-9 gap-2 px-3.5">
              <Download className="size-4" />
              Export
            </Button>
            <Button className="h-9 gap-2 px-3.5" onClick={() => setNewOpen(true)}>
              <Plus className="size-4" />
              New member
            </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex h-9 items-center gap-2 rounded-lg border border-ink/10 bg-well px-3">
          <Search className="size-[15px] shrink-0 text-ink-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search team"
            placeholder="Search team…"
            className="w-[200px] bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
          />
        </div>
        <FilterSelect
          label="All roles"
          value={roleFilter}
          options={ROLES}
          onSelect={setRoleFilter}
        />
        <FilterSelect
          label="All statuses"
          value={statusFilter}
          options={MEMBER_STATUSES}
          onSelect={setStatusFilter}
        />
        <span className="flex-1" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex h-9 items-center gap-1.5 rounded-lg border border-ink/10 bg-well px-3 text-[13px] text-ink-2 outline-none transition-colors hover:bg-ink/5 data-[state=open]:bg-ink/5">
              {sortIcon}
              {sortLabel} {sortAsc ? "A–Z" : "Z–A"}
              <ChevronDown className="size-[13px] text-ink-muted" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={4}>
            {(["name", "role", "status"] as const).map((key) => {
              const lbl = key === "name" ? "Name" : key === "role" ? "Role" : "Status";
              return (
                <DropdownMenuItem
                  key={key}
                  onSelect={() => {
                    if (sortKey === key) {
                      setSortAsc((s) => !s);
                    } else {
                      setSortKey(key);
                      setSortAsc(true);
                    }
                  }}
                >
                  {lbl} {sortKey === key ? (sortAsc ? "A–Z" : "Z–A") : "A–Z"}
                  {sortKey === key && <Check className="ml-auto size-3.5 text-ink-muted" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <TeamTable teamMembers={visible} onEdit={(m) => setEditing(m)} onDelete={(m) => setDeleting(m)} />
      <NewMemberDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        onInvite={(name, email) => setInvite({ open: true, name, email })}
      />
      <EditMemberDialog member={editing} open={editing !== null} onOpenChange={(open) => !open && setEditing(null)} />
      <DeleteMemberDialog
        member={deleting}
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={() => setDeleting(null)}
      />
      <InviteSentDialog
        open={invite.open}
        onOpenChange={(open) => setInvite((s) => ({ ...s, open }))}
        name={invite.name}
        email={invite.email}
      />
    </div>
  );
}

function FilterSelect<T extends string>({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: T | null;
  options: readonly T[];
  onSelect: (v: T | null) => void;
}) {
  const display = value ?? label;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex h-9 items-center gap-1.5 rounded-lg border border-ink/10 bg-well px-3 text-[13px] text-ink-2 outline-none transition-colors hover:bg-ink/5 data-[state=open]:bg-ink/5">
          {display}
          <ChevronDown className="size-[13px] text-ink-muted" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={4}>
        <DropdownMenuItem onSelect={() => onSelect(null)}>
          {label}
          {value === null && <Check className="ml-auto size-3.5 text-ink-muted" />}
        </DropdownMenuItem>
        {options.map((opt) => (
          <DropdownMenuItem key={opt} onSelect={() => onSelect(opt)}>
            {opt}
            {value === opt && <Check className="ml-auto size-3.5 text-ink-muted" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
