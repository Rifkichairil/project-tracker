"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ChevronDown, Download, Plus, Search } from "lucide-react";
import { employees } from "@/data/employees";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { EmployeesTable } from "./employees-table";
import { NewEmployeeDialog } from "./new-employee-dialog";
import { EditEmployeeDialog } from "./edit-employee-dialog";
import { InviteSentDialog } from "./invite-sent-dialog";

export function EmployeesView() {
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
    if (!q) return employees;
    return employees.filter(
      (e) => e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.role.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Employees"
        subtitle="Manage your team — roles control what each member can access."
        actions={
          <>
            <Button variant="secondary" className="h-9 gap-2 px-3.5">
              <Download className="size-4" />
              Export
            </Button>
            <Button className="h-9 gap-2 px-3.5" onClick={() => setNewOpen(true)}>
              <Plus className="size-4" />
              New Employee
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
            aria-label="Search employees"
            placeholder="Search employees…"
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
      <EmployeesTable employees={visible} onEdit={() => setEditOpen(true)} />
      <NewEmployeeDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        onInvite={(name, email) => setInvite({ open: true, name, email })}
      />
      <EditEmployeeDialog open={editOpen} onOpenChange={setEditOpen} />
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
