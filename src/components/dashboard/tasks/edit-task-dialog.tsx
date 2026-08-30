"use client";

import { useState } from "react";
import { Calendar, Check, ChevronDown, Loader2 } from "lucide-react";
import { Popover, Select } from "radix-ui";
import { initialsOf, toneFor } from "@/lib/member-display";
import type { ColumnId, TaskDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { COLUMNS } from "./task-board";

const PRIORITIES = ["High", "Medium", "Low"] as const;

const selectContentClass =
  "z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

export function EditTaskDialog({
  open,
  onOpenChange,
  members = [],
  task,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members?: { id: string; name: string; role: string }[];
  task: TaskDetail | null;
  onSave: (task: TaskDetail) => Promise<boolean>;
}) {
  const teamMembers = members;
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [statusId, setStatusId] = useState<ColumnId>("backlog");
  const [priority, setPriority] = useState<TaskDetail["priority"]>("Medium");
  const [picId, setPicId] = useState(teamMembers[0]?.id ?? "");
  const [dueISO, setDueISO] = useState("");
  const [teamIds, setTeamIds] = useState<string[]>([]);
  const [description, setDescription] = useState("");

  // Seed the fields from the task whenever the dialog opens.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open && task) {
      const picName = task.team.find((m) => m.isPic)?.name;
      setTitle(task.title);
      setStatusId(COLUMNS.find((c) => c.name === task.status)?.id ?? "backlog");
      setPriority(task.priority);
      setPicId(teamMembers.find((m) => m.name === picName)?.id ?? teamMembers[0]?.id ?? "");
      setDueISO(isoFromDate(task.dueFull));
      setTeamIds(task.team.filter((m) => m.selected && m.name !== picName).map((m) => m.name));
      setDescription(task.description);
    }
  }

  const toggleTeam = (name: string) =>
    setTeamIds((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));

  if (!task) return null;

  const pic = teamMembers.find((m) => m.id === picId)!;
  const columnLabel = COLUMNS.find((c) => c.id === statusId)?.name ?? "Backlog";
  // Mock tasks may list members absent from the team menu — keep those untouched.
  const knownNames = new Set(teamMembers.map((m) => m.name));

  const save = async () => {
    if (saving) return;
    const team = [
      {
        ref: { initials: initialsOf(pic?.name ?? "?"), tone: toneFor(0) },
        name: pic.name,
        role: pic.role,
        isPic: true,
        selected: true,
      },
      ...task.team.filter((m) => !knownNames.has(m.name)).map((m) => ({ ...m, isPic: false })),
      ...teamMembers
        .filter((m) => m.id !== picId)
        .map((m) => ({
          ref: { initials: initialsOf(m.name), tone: toneFor(2) },
          name: m.name,
          role: m.role,
          isPic: false,
          selected: teamIds.includes(m.name),
        })),
    ];
    const updated: TaskDetail = {
      ...task,
      title: title.trim() || task.title,
      status: columnLabel,
      column: statusId,
      priority,
      due: dueISO ? `Due ${formatShort(dueISO)}` : task.due,
      dueFull: dueISO ? formatLong(dueISO) : task.dueFull,
      description,
      team,
      teamSize: team.filter((m) => m.selected).length,
    };
    setSaving(true);
    try {
      // Dialog stays open until the parent confirms the row is saved on the DB.
      const ok = await onSave(updated);
      if (ok !== false) onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[600px] max-w-full">
        <ModalHeader title="Edit task" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">Update the task details, its column, and who works on it.</p>
          <Field label="Task name">
            <WellInput value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <div className="flex gap-4">
            <Field label="Status" className="flex-1">
              <Select.Root value={statusId} onValueChange={(c) => setStatusId(c as ColumnId)}>
                <Select.Trigger className="flex h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 text-sm text-ink outline-none">
                  <div className="flex items-center gap-2.5">
                    <span className="size-2 rounded-full bg-accent-strong" />
                    <Select.Value />
                  </div>
                  <Select.Icon>
                    <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                    <Select.Viewport className="max-h-[280px]">
                      {COLUMNS.map((c) => (
                        <Select.Item
                          key={c.id}
                          value={c.id}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                        >
                          <Select.ItemText>{c.name}</Select.ItemText>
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
            <Field label="Priority" className="flex-1">
              <Select.Root value={priority} onValueChange={(p) => setPriority(p as TaskDetail["priority"])}>
                <Select.Trigger className="flex h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 text-sm text-ink outline-none">
                  <Select.Value />
                  <Select.Icon>
                    <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                    <Select.Viewport>
                      {PRIORITIES.map((p) => (
                        <Select.Item
                          key={p}
                          value={p}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                        >
                          <Select.ItemText>{p}</Select.ItemText>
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
          </div>
          <div className="flex gap-4">
            <Field label="PIC · person in charge" className="flex-1">
              <Select.Root value={picId} onValueChange={setPicId}>
                <Select.Trigger className="flex h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 text-sm text-ink outline-none">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar initials={initialsOf(pic?.name ?? "?")} tone={toneFor(0)} size={22} />
                    <span className="truncate">{pic.name}</span>
                  </div>
                  <Select.Icon>
                    <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                    <Select.Viewport className="max-h-[280px]">
                      {teamMembers.map((m) => (
                        <Select.Item
                          key={m.id}
                          value={m.id}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Avatar initials={initialsOf(m.name)} tone={toneFor(2)} size={22} />
                            <Select.ItemText className="truncate">{m.name}</Select.ItemText>
                          </div>
                          <Select.ItemIndicator>
                            <Check className="size-4 shrink-0 text-accent-strong" />
                          </Select.ItemIndicator>
                        </Select.Item>
                      ))}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            </Field>
            <Field label="Due date" className="flex-1">
              <label className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                <Calendar className="size-[15px] shrink-0 text-ink-2" />
                <input
                  type="date"
                  required
                  value={dueISO}
                  onChange={(e) => e.target.value && setDueISO(e.target.value)}
                  aria-label="Due date"
                  className="w-full bg-transparent text-[13.5px] text-ink outline-none [color-scheme:light]"
                />
              </label>
            </Field>
          </div>
          <Field label="Description">
            <WellTextarea
              className="min-h-[52px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">Team · who works on it</span>
              <span className="font-mono text-[11px] text-accent-strong">{teamIds.length + 1} selected</span>
            </div>
            <Popover.Root>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 py-2 text-left outline-none"
                >
                  <span className="truncate text-sm text-ink">
                    PIC + {teamIds.length} member{teamIds.length === 1 ? "" : "s"}
                  </span>
                  <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  align="start"
                  sideOffset={4}
                  className="z-50 max-h-[280px] w-(--radix-popover-trigger-width) overflow-y-auto rounded-md border border-line bg-surface p-1.5 shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
                >
                  {teamMembers.map((m) => {
                    const isPic = m.id === picId;
                    const selected = isPic || teamIds.includes(m.name);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        disabled={isPic}
                        onClick={() => toggleTeam(m.name)}
                        className={
                          "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left outline-none select-none transition-colors" +
                          (isPic ? " cursor-default opacity-60" : " cursor-pointer hover:bg-well")
                        }
                      >
                        <Avatar initials={initialsOf(m.name)} tone={toneFor(2)} size={22} />
                        <div className="grid min-w-0 flex-1 gap-0.5">
                          <span className="truncate text-sm text-ink">{m.name}</span>
                          <span className="truncate font-mono text-[10.5px] text-ink-muted">{m.role}</span>
                        </div>
                        {isPic && (
                          <span className="rounded-pill bg-sage-soft px-2 py-0.5 font-mono text-[9px] uppercase text-sage">PIC</span>
                        )}
                        {!isPic && selected && <Check className="size-4 shrink-0 text-accent-strong" />}
                      </button>
                    );
                  })}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" disabled={saving} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="h-9 gap-2 px-4" disabled={saving} onClick={save}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}

function isoFromDate(full: string): string {
  const d = new Date(`${full}`);
  return Number.isNaN(d.getTime())
    ? ""
    : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatShort(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatLong(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
