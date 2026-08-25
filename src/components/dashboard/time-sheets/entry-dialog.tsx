"use client";

import { useState } from "react";
import { Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, Loader2 } from "lucide-react";
import { Popover, Select } from "radix-ui";
import { cn } from "@/lib/utils";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";
import type { Entry, EntryStatus } from "@/types";

export interface EntrySavePayload {
  id?: string; // present when editing
  projectId: string;
  date: string;
  hours: number;
  start: string;
  end: string;
  description: string;
  status: EntryStatus;
}

// 15-minute slots from 00:00 to 23:45
const TIME_SLOTS = Array.from({ length: 96 }, (_, i) => {
  const h = String(Math.floor(i / 4)).padStart(2, "0");
  const m = String((i % 4) * 15).padStart(2, "0");
  return `${h}:${m}`;
});

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const YEARS = Array.from({ length: 26 }, (_, i) => 2010 + i); // 2010–2035

const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

const todayISO = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

const selectContentClass =
  "z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

/** Shared create/edit dialog — pass `entry` to edit an existing time sheet entry. */
export function EntryDialog({
  entry,
  open,
  projects,
  onOpenChange,
  onSave,
}: {
  entry: Entry | null;
  open: boolean;
  projects: { id: string; label: string }[];
  onOpenChange: (open: boolean) => void;
  onSave: (payload: EntrySavePayload) => void | Promise<boolean>;
}) {
  const isEdit = entry !== null;
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState(() => entry?.date ?? todayISO());
  const [projectId, setProjectId] = useState(() => entry?.projectId ?? projects[0]?.id ?? "");
  const [start, setStart] = useState(() => entry?.span.split("–")[0]?.trim() ?? "09:00");
  const [end, setEnd] = useState(() => entry?.span.split("–")[1]?.trim() ?? "17:30");
  const [description, setDescription] = useState(() => entry?.description ?? "");

  // Re-seed from the entry (or blanks) every time the dialog opens, so a
  // reopened form never carries over what was typed in a previous session.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setDate(entry?.date ?? todayISO());
      setProjectId(entry?.projectId ?? projects[0]?.id ?? "");
      setStart(entry?.span.split("–")[0]?.trim() ?? "09:00");
      setEnd(entry?.span.split("–")[1]?.trim() ?? "17:30");
      setDescription(entry?.description ?? "");
    }
  }

  const hours = Math.max(0, toMinutes(end) - toMinutes(start)) / 60;
  const hoursLabel = `${Number.isInteger(hours) ? hours : hours.toFixed(1)} hours`;

  const save = async (asDraft: boolean) => {
    if (!projectId || saving) return;
    setSaving(true);
    try {
      // Dialog stays open until the parent confirms the row is visible in the list.
      const ok = await onSave({
        id: isEdit ? entry.id : undefined,
        projectId,
        date,
        hours,
        start,
        end,
        description,
        status: asDraft ? "Draft" : isEdit ? entry.status : "Submitted",
      });
      if (ok !== false) onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[640px] max-w-full">
        <ModalHeader
          title={isEdit ? "Edit time sheet entry" : "New time sheet entry"}
          onClose={() => onOpenChange(false)}
        />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">
            {isEdit
              ? "Update the log details — duration is calculated from start and end."
              : "Log time for a project — duration is calculated from start and end."}
          </p>
          <Field label="Date">
            <DatePicker value={date} onValueChange={setDate} />
          </Field>
          <Field label="Project">
            <Select.Root value={projectId} onValueChange={setProjectId}>
              <Select.Trigger className="flex h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 text-sm text-ink outline-none">
                <Select.Value placeholder="Select project" />
                <Select.Icon>
                  <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                  <Select.Viewport className="max-h-[280px]">
                    {projects.map((p) => (
                      <Select.Item
                        key={p.id}
                        value={p.id}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                      >
                        <Select.ItemText>{p.label}</Select.ItemText>
                        <Select.ItemIndicator>
                          <Check className="size-4 text-accent-strong" />
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </Field>
          <Field label="Description">
            <WellTextarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div className="flex gap-4">
            <Field label="Start" className="flex-1">
              <TimeSelect value={start} onValueChange={setStart} />
            </Field>
            <Field label="End" className="flex-1">
              <TimeSelect value={end} onValueChange={setEnd} />
            </Field>
          </div>
          <div className="flex items-center gap-2.5 rounded-md bg-accent-soft px-3.5 py-3">
            <Clock className="size-4 shrink-0 text-accent-strong" />
            <span className="font-heading text-lg font-semibold text-accent-strong">{hoursLabel}</span>
            <span className="flex-1" />
            <span className="font-mono text-[11px] text-ink-2">
              {start} – {end} · auto-calculated
            </span>
          </div>
          <Field label="Notes (optional)">
            <WellInput placeholder="Anything worth remembering…" />
          </Field>
        </div>
        <ModalFooter>
          <Button variant="ghost" className="h-9 px-3 text-ink-muted hover:text-ink" onClick={() => onOpenChange(false)}>
            Discard
          </Button>
          <span className="flex-1" />
          <Button variant="secondary" className="h-9 px-4" disabled={saving} onClick={() => save(true)}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : null}
            {saving ? "Saving…" : "Save as Draft"}
          </Button>
          <Button className="h-9 px-4" disabled={saving} onClick={() => save(false)}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : null}
            {saving ? "Saving…" : "Save Entry"}
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}

function DatePicker({ value, onValueChange }: { value: string; onValueChange: (iso: string) => void }) {
  const [open, setOpen] = useState(false);
  // Calendar view follows `value` unless the user is browsing other months.
  const [view, setView] = useState(() => {
    const d = new Date(`${value}T00:00:00`);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [prevValue, setPrevValue] = useState(value);
  if (prevValue !== value) {
    setPrevValue(value);
    setView(new Date(new Date(`${value}T00:00:00`).getFullYear(), new Date(`${value}T00:00:00`).getMonth(), 1));
  }

  const changeMonth = (delta: number) =>
    setView((v) => new Date(v.getFullYear(), v.getMonth() + delta, 1));

  const firstDay = new Date(view.getFullYear(), view.getMonth(), 1);
  const offset = (firstDay.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, d) => {
      const day = String(d + 1).padStart(2, "0");
      const month = String(view.getMonth() + 1).padStart(2, "0");
      return `${view.getFullYear()}-${month}-${day}`;
    }),
  ];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="flex h-10 w-full items-center gap-2.5 rounded-md bg-well px-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <Calendar className="size-[15px] shrink-0 text-ink-2" />
          <span className="text-sm text-ink">{formatDate(value)}</span>
        </button>
      </Popover.Trigger>
      <Popover.Content
        align="start"
        sideOffset={4}
        className="z-50 rounded-lg border border-line bg-surface p-3 shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
      >
        <div className="flex items-center justify-between px-1 pb-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
            className="flex size-7 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-well hover:text-ink"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="flex items-center gap-1">
            <Select.Root
              value={String(view.getMonth())}
              onValueChange={(m) => setView(new Date(view.getFullYear(), Number(m), 1))}
            >
              <Select.Trigger className="flex h-7 items-center gap-1 rounded-md bg-well px-2 font-heading text-[15px] font-semibold text-ink outline-none">
                <Select.Value />
                <Select.Icon>
                  <ChevronDown className="size-3.5 text-ink-2" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                  <Select.Viewport className="max-h-[240px]">
                    {MONTHS.map((m, i) => (
                      <Select.Item
                        key={m}
                        value={String(i)}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                      >
                        <Select.ItemText>{m}</Select.ItemText>
                        {i === view.getMonth() && <Check className="size-4 text-accent-strong" />}
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
            <Select.Root
              value={String(view.getFullYear())}
              onValueChange={(y) => setView(new Date(Number(y), view.getMonth(), 1))}
            >
              <Select.Trigger className="flex h-7 items-center gap-1 rounded-md bg-well px-2 font-heading text-[15px] font-semibold text-ink outline-none">
                <Select.Value />
                <Select.Icon>
                  <ChevronDown className="size-3.5 text-ink-2" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                  <Select.Viewport className="max-h-[240px]">
                    {YEARS.map((y) => (
                      <Select.Item
                        key={y}
                        value={String(y)}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                      >
                        <Select.ItemText>{y}</Select.ItemText>
                        {y === view.getFullYear() && <Check className="size-4 text-accent-strong" />}
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
            className="flex size-7 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-well hover:text-ink"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
            <span key={d} className="pb-1 text-center font-mono text-[10px] uppercase text-ink-muted">
              {d}
            </span>
          ))}
          {cells.map((iso, i) =>
            iso === null ? (
              <span key={i} />
            ) : (
              <button
                key={i}
                type="button"
                onClick={() => {
                  onValueChange(iso);
                  setOpen(false);
                }}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md text-[13px] transition-colors",
                  iso === value
                    ? "bg-accent-strong font-semibold text-on-accent"
                    : "text-ink hover:bg-well"
                )}
              >
                {Number(iso.slice(-2))}
              </button>
            )
          )}
        </div>
      </Popover.Content>
    </Popover.Root>
  );
}

function TimeSelect({ value, onValueChange }: { value: string; onValueChange: (v: string) => void }) {
  return (
    <Select.Root value={value} onValueChange={onValueChange}>
      <Select.Trigger className="flex h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 font-mono text-sm text-ink outline-none">
        <Select.Value />
        <Select.Icon>
          <ChevronDown className="size-[15px] shrink-0 text-ink-muted" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
          <Select.Viewport className="max-h-[280px]">
            {TIME_SLOTS.map((t) => (
              <Select.Item
                key={t}
                value={t}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-1.5 font-mono text-sm text-ink outline-none select-none data-highlighted:bg-well"
              >
                <Select.ItemText>{t}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check className="size-4 text-accent-strong" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
