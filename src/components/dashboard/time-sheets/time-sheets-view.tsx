"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Download, Loader2, Plus } from "lucide-react";
import { Popover } from "radix-ui";
import { Combobox } from "@/components/ui/combobox";
import { summarize, weekSummary } from "@/data/entries";
import { useToast } from "@/components/ui/toaster";
import { usePermissions } from "@/hooks/use-permissions";
import type { Entry, EntryStatus } from "@/types";
import { PageHeader } from "@/components/page-header";
import { WeekChart } from "@/components/week-chart";
import { CalendarInput } from "@/components/ui/calendar-input";
import { Button } from "@/components/ui/button";
import { EntriesTable } from "./entries-table";
import { EntryDialog } from "./entry-dialog";
import { DeleteEntryDialog } from "./delete-entry-dialog";

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const mondayOf = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  const shift = (d.getDay() + 6) % 7; // Monday-first
  return toISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() - shift));
};

const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00`);
  return toISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
};

const fmtRange = (fromIso: string, toIso: string) =>
  `${new Date(`${fromIso}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "long" })} – ${new Date(
    `${toIso}T00:00:00`,
  ).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}`;

type ApiEntry = {
  e: {
    id: string;
    projectId: string;
    workDate: string;
    hours: string;
    startTime: string;
    endTime: string;
    description: string | null;
    status: EntryStatus;
  };
  projectName: string;
  client: string;
  memberName: string;
};

function mapEntry(r: ApiEntry): Entry {
  const h = Number(r.e.hours);
  return {
    id: r.e.id,
    projectId: r.e.projectId,
    date: r.e.workDate,
    project: `${r.client} — ${r.projectName}`,
    memberName: r.memberName,
    description: r.e.description ?? "",
    hours: `${Number.isInteger(h) ? h : h.toFixed(1)} h`,
    span: `${r.e.startTime} – ${r.e.endTime}`,
    status: r.e.status,
  };
}

export function TimeSheetsView() {
  const { toast } = useToast();
  const { can } = usePermissions();
  // Week range state — Monday-anchored. Both filter chips are live inputs.
  const [from, setFrom] = useState(() => mondayOf(toISO(new Date())));
  const [to, setTo] = useState(() => addDays(mondayOf(toISO(new Date())), 6));
  const [applied, setApplied] = useState<{ from: string; to: string } | null>(null); // filters actually sent
  const [rows, setRows] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false); // filter fetch in flight
  const [projects, setProjects] = useState<{ id: string; label: string }[]>([]);
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [memberFilter, setMemberFilter] = useState<string | null>(null); // null = own entries
  const [entryOpen, setEntryOpen] = useState(false);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [deleting, setDeleting] = useState<Entry | null>(null);

  const shown = applied ?? { from, to };

  const load = useCallback(async (range: { from: string; to: string }, memberId?: string | null) => {
    setLoading(true);
    try {
      const m = memberId === undefined ? "" : memberId ? `&member=${memberId}` : "";
      const res = await fetch(`/api/time-entries?from=${range.from}&to=${range.to}${m}`);
      if (!res.ok) return;
      const data = (await res.json()) as { entries: ApiEntry[] };
      setRows(data.entries.map(mapEntry));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load({ from, to });
    setApplied({ from, to });
    // initial fetch only — later loads go through nav/Apply handlers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      .then((d: { projects: { id: string; name: string; client: string }[] }) =>
        setProjects(d.projects.map((p) => ({ id: p.id, label: `${p.client} — ${p.name}` }))),
      );
    fetch("/api/team/members")
      .then((r) => (r.ok ? r.json() : { members: [] }))
      .then((d: { members: { id: string; name: string }[] }) => setMembers(d.members));
  }, []);

  const summary = useMemo(() => summarize(rows), [rows]);

  function shiftWeek(days: number) {
    const nextFrom = addDays(shown.from, days);
    const nextTo = addDays(shown.to, days);
    setFrom(nextFrom);
    setTo(nextTo);
    setApplied({ from: nextFrom, to: nextTo });
    load({ from: nextFrom, to: nextTo }, memberFilter);
  }

  // Order: save → refresh list → close dialog → toast (delayed so it lands
  // after the modal's closing animation). Returns false to keep the dialog open.
  async function saveEntry(p: import("./entry-dialog").EntrySavePayload) {
    const res = await fetch(p.id ? `/api/time-entries/${p.id}` : "/api/time-entries", {
      method: p.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: p.projectId,
        date: p.date,
        hours: p.hours,
        start: p.start,
        end: p.end,
        description: p.description,
        status: p.status,
      }),
    });
    if (!res.ok) {
      toast({ variant: "error", title: "Failed to save the entry." });
      return false;
    }
    await load(applied ?? { from, to }, memberFilter);
    setTimeout(() => toast({ title: p.id ? "Entry updated" : "Entry saved" }), 250);
    return true;
  }

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Time sheets"
        subtitle={`Your logged time · ${fmtRange(shown.from, shown.to)}.`}
        actions={
          <>
            <Button variant="secondary" className="h-9 gap-2 px-3.5">
              <Download className="size-4" />
              Export
            </Button>
            {can("timesheets", "canCreate") && (
              <Button className="h-9 gap-2 px-3.5" onClick={() => setEntryOpen(true)}>
                <Plus className="size-4" />
                New entry
              </Button>
            )}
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
            onClick={() => shiftWeek(-7)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="px-2 text-sm text-ink">{fmtRange(shown.from, shown.to)}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next week"
            className="size-[34px] rounded-md bg-well text-ink-2 hover:text-ink"
            onClick={() => shiftWeek(7)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <MemberFilter members={members} value={memberFilter} onSelect={(id) => {
          setMemberFilter(id);
          load(applied ?? { from, to }, id);
        }} />
        <span className="flex-1" />
        <div className="w-[150px]">
          <CalendarInput value={from} onChange={setFrom} max={to} label="From date" />
        </div>
        <span className="font-mono text-[11px] text-ink-muted">to</span>
        <div className="w-[150px]">
          <CalendarInput value={to} onChange={setTo} min={from} label="To date" />
        </div>
        <Button className="h-10 gap-2 px-3.5" disabled={!from || !to || from > to} onClick={() => {
          const range = { from, to };
          setApplied(range);
          load(range, memberFilter);
        }}>
          Apply
        </Button>
      </div>
      <div className="flex items-center justify-between gap-6 rounded-lg bg-surface p-5">
        <div className="grid w-[200px] shrink-0 gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">{weekSummary.caption}</span>
          <span className="font-heading text-[38px] font-semibold leading-none text-ink">{summary.total}</span>
          <span className="text-[13.5px] text-ink-2">{summary.sub}</span>
        </div>
        <WeekChart hours={summary.hours} />
      </div>
      <div className="relative">
        <EntriesTable
          entries={rows}
          onEdit={setEditing}
          onDelete={(id) => setDeleting(rows.find((e) => e.id === id) ?? null)}
          canUpdate={can("timesheets", "canUpdate")}
          canDelete={can("timesheets", "canDelete")}
        />
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 rounded-lg bg-surface/70 backdrop-blur-[2px]">
            <Loader2 className="size-6 animate-spin text-accent-strong" />
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-2">Searching…</span>
          </div>
        )}
      </div>      {rows.length === 0 && (
        <p className="px-1 text-sm text-ink-muted">No entries in this range — log one or move the filters.</p>
      )}
      <EntryDialog
        key={editing?.id ?? "new"}
        entry={editing}
        open={entryOpen || editing !== null}
        projects={projects}
        onOpenChange={(open) => {
          if (!open) {
            setEntryOpen(false);
            setEditing(null);
          }
        }}
        onSave={saveEntry}
      />
      <DeleteEntryDialog
        entry={deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return false;
          const res = await fetch(`/api/time-entries/${deleting.id}`, { method: "DELETE" });
          if (!res.ok) {
            toast({ variant: "error", title: "Failed to delete the entry." });
            return false;
          }
          await load(applied ?? { from, to }, memberFilter);
          setTimeout(() => toast({ title: "Entry deleted" }), 250);
          setDeleting(null);
          return true;
        }}
      />
    </div>
  );
}

/** Team member dropdown — null shows the signed-in member's own entries. */
function MemberFilter({
  members,
  value,
  onSelect,
}: {
  members: { id: string; name: string }[];
  value: string | null;
  onSelect: (id: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = members.find((m) => m.id === value);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="flex h-9 min-w-[180px] items-center gap-1.5 rounded-lg border border-ink/10 bg-well px-3 text-left text-[13px] text-ink-2 outline-none transition-colors hover:bg-ink/5 data-[state=open]:bg-ink/5">
        {current?.name ?? "My entries"}
        <ChevronDown className="ml-auto size-[13px] shrink-0 text-ink-muted" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={4} className="z-50">
          <Combobox
            items={[{ value: "", label: "My entries" }, ...members.map((m) => ({ value: m.id, label: m.name }))]}
            value={value ?? ""}
            onSelect={(v) => {
              onSelect(v || null);
              setOpen(false);
            }}
            searchPlaceholder="Search members…"
            contentClassName="w-[220px]"
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
