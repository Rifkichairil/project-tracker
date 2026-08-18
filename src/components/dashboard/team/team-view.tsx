"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ChevronDown, Download, Plus, Search } from "lucide-react";
import { teamMembers } from "@/data/team";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { TeamTable } from "./team-table";
import { NewMemberDialog } from "./new-member-dialog";
import { EditMemberDialog } from "./edit-member-dialog";
import { InviteSentDialog } from "./invite-sent-dialog";

export function TeamView() {
  const [query, setQuery] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [invite, setInvite] = useState<{ open: boolean; name: string; email: string }>({
    open: false,
    name: "",
    email: "",
  });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return teamMembers;
    return teamMembers.filter(
      (m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.role.toLowerCase().includes(q),
    );
  }, [query]);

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
        <div className="flex h-9 w-[270px] items-center gap-2 rounded-md bg-well px-3">
          <Search className="size-[15px] shrink-0 text-ink-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search team"
            placeholder="Search team…"
            className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
          />
        </div>
        <FilterSelect label="All roles" />
        <FilterSelect label="All statuses" />
        <span className="flex-1" />
        <Button variant="secondary" className="h-9 gap-1.5 px-3 text-[13px]">
          <ArrowUpDown className="size-[13px] text-ink-2" />
          Name A–Z
          <ChevronDown className="size-[13px] text-ink-muted" />
        </Button>
      </div>
      <TeamTable teamMembers={visible} onEdit={() => setEditOpen(true)} />
      <NewMemberDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        onInvite={(name, email) => setInvite({ open: true, name, email })}
      />
      <EditMemberDialog open={editOpen} onOpenChange={setEditOpen} />
      <InviteSentDialog
        open={invite.open}
        onOpenChange={(open) => setInvite((s) => ({ ...s, open }))}
        name={invite.name}
        email={invite.email}
      />
    </div>
  );
}

function FilterSelect({ label }: { label: string }) {
  return (
    <div className="flex h-9 items-center gap-1.5 rounded-md bg-well px-3">
      <span className="text-[13px] text-ink-2">{label}</span>
      <ChevronDown className="size-[13px] text-ink-muted" />
    </div>
  );
}
