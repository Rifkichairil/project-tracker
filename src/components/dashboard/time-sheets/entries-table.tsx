"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Entry } from "@/types";
import { weekSummary } from "@/data/entries";
import { DataTable } from "@/components/data-table";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

const DATE = "w-[140px] shrink-0";
const PROJECT = "w-[210px] shrink-0";
const HOURS = "w-[130px] shrink-0";
const STATUS = "w-[120px] shrink-0";
const ACTIONS = "w-[88px] shrink-0";

export function EntriesTable({
  entries,
  onDelete,
}: {
  entries: Entry[];
  onDelete: (id: string) => void;
}) {
  return (
    <DataTable
      headers={[
        <span key="d" className={DATE}>DATE</span>,
        <span key="p" className={PROJECT}>PROJECT</span>,
        <span key="x" className="min-w-0 flex-1">DESCRIPTION</span>,
        <span key="h" className={HOURS}>HOURS</span>,
        <span key="s" className={STATUS}>STATUS</span>,
        <span key="a" className={ACTIONS} />,
      ]}
      footerLeft={weekSummary.count}
      footerRight={weekSummary.totalLabel}
    >
      {entries.map((e) => (
        <div key={e.id} className="flex items-center gap-4 px-5 py-3.5">
          <span className={`${DATE} text-sm text-ink`}>{e.date}</span>
          <span className={`${PROJECT} truncate text-sm text-ink`}>{e.project}</span>
          <span className="min-w-0 flex-1 truncate text-sm text-ink-2">{e.description}</span>
          <div className={`${HOURS} grid gap-0.5`}>
            <span className="text-sm text-ink">{e.hours}</span>
            <span className="font-mono text-[10.5px] text-ink-muted">{e.span}</span>
          </div>
          <div className={STATUS}>
            <StatusPill status={e.status} tone={statusTone(e.status)} />
          </div>
          <div className={`${ACTIONS} flex items-center justify-end gap-1`}>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-ink" aria-label="Edit entry">
              <Pencil className="size-[15px]" />
            </Button>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-danger" aria-label="Delete entry" onClick={() => onDelete(e.id)}>
              <Trash2 className="size-[15px]" />
            </Button>
          </div>
        </div>
      ))}
    </DataTable>
  );
}
