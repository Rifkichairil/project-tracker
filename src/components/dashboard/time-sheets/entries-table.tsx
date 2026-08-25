"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Entry } from "@/types";
import { formatEntryDate } from "@/data/entries";
import { DataTable } from "@/components/data-table";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

const DATE = "w-[140px] shrink-0";
const PROJECT = "w-[210px] shrink-0";
const TEAM = "w-[120px] shrink-0";
const HOURS = "w-[130px] shrink-0";
const STATUS = "w-[120px] shrink-0";
const ACTIONS = "w-[88px] shrink-0";

export function EntriesTable({
  entries,
  onDelete,
  onEdit,
  canUpdate = true,
  canDelete = true,
}: {
  entries: Entry[];
  onDelete: (id: string) => void;
  onEdit: (entry: Entry) => void;
  canUpdate?: boolean;
  canDelete?: boolean;
}) {
  const total = entries.reduce((sum, e) => sum + (Number.parseFloat(e.hours) || 0), 0);
  const totalLabel = `${Number.isInteger(total) ? total : total.toFixed(1)} h total`;

  return (
    <DataTable
      headers={[
        { label: "DATE", className: DATE },
        { label: "PROJECT", className: PROJECT },
        { label: "TEAM", className: TEAM },
        { label: "DESCRIPTION", className: "min-w-0 flex-1" },
        { label: "HOURS", className: HOURS },
        { label: "STATUS", className: STATUS },
        { label: "", className: ACTIONS },
      ]}
      footerRight={totalLabel}
      rows={entries.map((e) => (
        <div key={e.id} className="flex items-center gap-4 px-5 py-3.5">
          <span className={`${DATE} text-sm text-ink`}>{formatEntryDate(e.date)}</span>
          <span className={`${PROJECT} truncate text-sm text-ink`}>{e.project}</span>
          <span className={`${TEAM} truncate text-sm text-ink`}>{e.memberName}</span>
          <span className="min-w-0 flex-1 truncate text-sm text-ink-2">{e.description}</span>
          <div className={`${HOURS} grid gap-0.5`}>
            <span className="text-sm text-ink">{e.hours}</span>
            <span className="font-mono text-[10.5px] text-ink-muted">{e.span}</span>
          </div>
          <div className={STATUS}>
            <StatusPill status={e.status} tone={statusTone(e.status)} />
          </div>
          <div className={`${ACTIONS} flex items-center justify-end gap-1`}>
            {canUpdate && (
              <Button
                variant="ghost"
                size="icon"
                className="size-[30px] text-ink-muted hover:bg-well hover:text-ink"
                aria-label={`Edit entry — ${e.description}`}
                onClick={() => onEdit(e)}
              >
                <Pencil className="size-[15px]" />
              </Button>
            )}
            {canDelete && (
              <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-danger" aria-label="Delete entry" onClick={() => onDelete(e.id)}>
                <Trash2 className="size-[15px]" />
              </Button>
            )}
          </div>
        </div>
      ))}
    />
  );
}
