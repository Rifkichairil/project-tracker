"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownAZ, ArrowUpAZ, Check, ChevronDown, Download, Loader2, Plus, Search } from "lucide-react";
import { ROLES, MEMBER_STATUSES } from "@/types";
import type { Member, Role, MemberStatus } from "@/types";
import { initialsOf, lastActiveLabel, toneFor } from "@/lib/member-display";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { usePermissions } from "@/hooks/use-permissions";
import { FilterSelect } from "@/components/ui/filter-select";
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

type MemberRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: MemberStatus;
  invitedAt: string | null;
  lastActiveAt: string | null;
};

function toMember(row: MemberRow, index: number): Member {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    lastActive: lastActiveLabel(row.lastActiveAt),
    initials: initialsOf(row.name),
    tone: toneFor(index),
  };
}

export function TeamView() {
  const { toast } = useToast();
  const { can } = usePermissions();
  const [members, setMembers] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | null>(null);
  const [statusFilter, setStatusFilter] = useState<MemberStatus | null>(null);
  const [sortKey, setSortKey] = useState<"name" | "role" | "status">("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [newOpen, setNewOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/team/members");
      if (!res.ok) return;
      const data = (await res.json()) as { members: MemberRow[] };
      setMembers(data.members.map(toMember));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const filtered = members.filter((m) => {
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
  }, [members, query, roleFilter, statusFilter, sortKey, sortAsc]);
  const [invite, setInvite] = useState<{
    open: boolean;
    memberId: string | null;
    name: string;
    email: string;
    code: string | null;
    emailSent: boolean;
  }>({
    open: false,
    memberId: null,
    name: "",
    email: "",
    code: null,
    emailSent: false,
  });
  const [inviting, setInviting] = useState(false);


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
            {can("team", "canCreate") && (
              <Button className="h-9 gap-2 px-3.5" onClick={() => setNewOpen(true)}>
                <Plus className="size-4" />
                New member
              </Button>
            )}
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
          <DropdownMenuContent align="end" sideOffset={4} className="z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95">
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
      <div className="relative">
        <TeamTable
          teamMembers={visible}
          onEdit={(m) => setEditing(m)}
          onDelete={(m) => setDeleting(m)}
          canUpdate={can("team", "canUpdate")}
          canDelete={can("team", "canDelete")}
        />
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 rounded-lg bg-surface/70 backdrop-blur-[2px]">
            <Loader2 className="size-6 animate-spin text-accent-strong" />
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-2">Loading…</span>
          </div>
        )}
      </div>
      {members.length === 0 && !loading && <p className="px-1 text-sm text-ink-muted">No members yet — invite one to get started.</p>}
      <NewMemberDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        inviting={inviting}
        onInvite={async (name, email, role) => {
          setInviting(true);
          try {
            const res = await fetch("/api/team/members", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name, email, role }),
            });
            const data = (await res.json()) as {
              member?: { id: string; inviteCode: string };
              emailSent?: boolean;
              error?: string;
            };
            if (!res.ok) {
              toast({ variant: "error", title: data.error ?? "Failed to create invite." });
              return false;
            }
            setNewOpen(false);
            load();
            setInvite({
              open: true,
              memberId: data.member?.id ?? null,
              name,
              email,
              code: data.member?.inviteCode ?? null,
              emailSent: data.emailSent ?? false,
            });
            return true;
          } finally {
            setInviting(false);
          }
        }}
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
        code={invite.code}
        emailSent={invite.emailSent}
        memberId={invite.memberId}
      />
    </div>
  );
}
