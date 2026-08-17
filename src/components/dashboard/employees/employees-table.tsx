"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Employee } from "@/types";
import { Avatar } from "@/components/avatar";
import { DataTable } from "@/components/data-table";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

const EMAIL = "w-[230px] shrink-0";
const ROLE = "w-[110px] shrink-0";
const STATUS = "w-[120px] shrink-0";
const LAST = "w-[130px] shrink-0";
const ACTIONS = "w-[88px] shrink-0";

export function EmployeesTable({ employees, onEdit }: { employees: Employee[]; onEdit: () => void }) {
  return (
    <DataTable
      headers={[
        <span key="e" className="min-w-0 flex-1">EMPLOYEE</span>,
        <span key="m" className={EMAIL}>EMAIL</span>,
        <span key="r" className={ROLE}>ROLE</span>,
        <span key="s" className={STATUS}>STATUS</span>,
        <span key="l" className={LAST}>LAST ACTIVE</span>,
        <span key="a" className={ACTIONS} />,
      ]}
      footerLeft={`${employees.length} employees`}
      footerRight="Sorted by name · A–Z"
    >
      {employees.map((e) => (
        <div key={e.id} className="flex items-center gap-4 px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar initials={e.initials} tone={e.tone} size={30} />
            <span className="truncate text-sm text-ink">{e.name}</span>
          </div>
          <span className={`${EMAIL} truncate text-sm text-ink-2`}>{e.email}</span>
          <span className={`${ROLE} text-sm ${e.role === "Admin" ? "text-accent-strong" : "text-ink-2"}`}>{e.role}</span>
          <div className={STATUS}>
            <StatusPill status={e.status} tone={statusTone(e.status)} />
          </div>
          <span className={`${LAST} text-[12.5px] text-ink-2`}>{e.lastActive}</span>
          <div className={`${ACTIONS} flex items-center justify-end gap-1`}>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-ink" aria-label="Edit employee" onClick={onEdit}>
              <Pencil className="size-[15px]" />
            </Button>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-danger" aria-label="Delete employee">
              <Trash2 className="size-[15px]" />
            </Button>
          </div>
        </div>
      ))}
    </DataTable>
  );
}
