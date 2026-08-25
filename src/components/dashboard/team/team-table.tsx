"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Member } from "@/types";
import { Avatar } from "@/components/avatar";
import { DataTable } from "@/components/data-table";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

const EMAIL = "w-[230px] shrink-0";
const ROLE = "w-[110px] shrink-0";
const STATUS = "w-[120px] shrink-0";
const LAST = "w-[130px] shrink-0";
const ACTIONS = "w-[88px] shrink-0";

export function TeamTable({ teamMembers, onEdit, onDelete, canUpdate = true, canDelete = true }: { teamMembers: Member[]; onEdit: (member: Member) => void; onDelete: (member: Member) => void; canUpdate?: boolean; canDelete?: boolean }) {
  return (
    <DataTable
      headers={[
        { label: "MEMBER", className: "min-w-0 flex-1" },
        { label: "EMAIL", className: EMAIL },
        { label: "ROLE", className: ROLE },
        { label: "STATUS", className: STATUS },
        { label: "LAST ACTIVE", className: LAST },
        { label: "", className: ACTIONS },
      ]}
      rows={teamMembers.map((m) => (
        <div key={m.id} className="flex items-center gap-4 px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar initials={m.initials} tone={m.tone} size={30} />
            <span className="truncate text-sm text-ink">{m.name}</span>
          </div>
          <span className={`${EMAIL} truncate text-sm text-ink-2`}>{m.email}</span>
          <span className={`${ROLE} text-sm ${m.role === "Admin" ? "text-accent-strong" : "text-ink-2"}`}>{m.role}</span>
          <div className={STATUS}>
            <StatusPill status={m.status} tone={statusTone(m.status)} />
          </div>
          <span className={`${LAST} text-[12.5px] text-ink-2`}>{m.lastActive}</span>
          <div className={`${ACTIONS} flex items-center justify-end gap-1`}>
            {canUpdate && (
              <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-ink" aria-label="Edit member" onClick={() => onEdit(m)}>
                <Pencil className="size-[15px]" />
              </Button>
            )}
            {canDelete && (
              <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-danger" aria-label="Delete member" onClick={() => onDelete(m)}>
                <Trash2 className="size-[15px]" />
              </Button>
            )}
          </div>
        </div>
      ))}
    />
  );
}
