"use client";

import { useState } from "react";
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Download, Funnel, Plus } from "lucide-react";
import { entries, weekSummary } from "@/data/entries";
import type { Entry } from "@/types";
import { PageHeader } from "@/components/page-header";
import { WeekChart } from "@/components/week-chart";
import { Button } from "@/components/ui/button";
import { EntriesTable } from "./entries-table";
import { NewEntryDialog } from "./new-entry-dialog";
import { DeleteEntryDialog } from "./delete-entry-dialog";

const PERIODS = ["October 7 – 13, 2024", "October 14 – 20, 2024", "October 21 – 27, 2024"];

export function TimeSheetsView() {
  const [periodIndex, setPeriodIndex] = useState(1);
  const [entryOpen, setEntryOpen] = useState(false);
  const [deleting, setDeleting] = useState<Entry | null>(null);

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Time sheets"
        subtitle="Track time across projects — filtered to October 14 – 20."
        actions={
          <>
            <Button variant="secondary" className="h-9 gap-2 px-3.5">
              <Download className="size-4" />
              Export
            </Button>
            <Button className="h-9 gap-2 px-3.5" onClick={() => setEntryOpen(true)}>
              <Plus className="size-4" />
              New entry
            </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous week"
            className="size-[34px] rounded-md bg-well text-ink-2 hover:text-ink"
            onClick={() => setPeriodIndex((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="px-2 text-sm text-ink">{PERIODS[periodIndex]}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next week"
            className="size-[34px] rounded-md bg-well text-ink-2 hover:text-ink"
            onClick={() => setPeriodIndex((i) => Math.min(PERIODS.length - 1, i + 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <span className="flex-1" />
        <Button variant="secondary" className="h-9 gap-1.5 bg-accent-soft px-3 text-[13px] text-accent-strong hover:bg-accent-soft/80">
          <Funnel className="size-[14px]" />
          Custom range
          <ChevronDown className="size-[14px]" />
        </Button>
        <div className="flex h-9 items-center gap-2 rounded-md bg-well px-3 text-[12.5px] text-ink">
          <Calendar className="size-[14px] text-ink-muted" />
          14 Oct 2024
        </div>
        <span className="font-mono text-[11px] text-ink-muted">to</span>
        <div className="flex h-9 items-center gap-2 rounded-md bg-well px-3 text-[12.5px] text-ink">
          <Calendar className="size-[14px] text-ink-muted" />
          20 Oct 2024
        </div>
        <Button className="h-9 gap-2 px-3.5">Apply</Button>
      </div>
      <div className="flex items-center justify-between gap-6 rounded-lg bg-surface p-5">
        <div className="grid w-[200px] shrink-0 gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">{weekSummary.caption}</span>
          <span className="font-heading text-[38px] font-semibold leading-none text-ink">{weekSummary.total}</span>
          <span className="text-[13.5px] text-ink-2">{weekSummary.sub}</span>
        </div>
        <WeekChart hours={weekSummary.hours} />
      </div>
      <EntriesTable
        entries={entries}
        onDelete={(id) => setDeleting(entries.find((e) => e.id === id) ?? null)}
      />
      <NewEntryDialog open={entryOpen} onOpenChange={setEntryOpen} />
      <DeleteEntryDialog entry={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
    </div>
  );
}
