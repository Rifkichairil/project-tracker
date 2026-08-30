"use client";

import { useState } from "react";
import { Calendar, Check, ChevronDown, Loader2, Plus, X } from "lucide-react";
import { Popover, Select } from "radix-ui";
import { initialsOf, toneFor } from "@/lib/member-display";
import { COLUMNS } from "./task-board";
import type { ColumnId, Task, TaskDetail, TaskInput, TaskPriority } from "@/types";
import { Avatar } from "@/components/avatar";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

const PRIORITIES: TaskPriority[] = ["High", "Medium", "Low"];

const selectContentClass =
  "z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

export function NewTaskDialog({
  open,
  onOpenChange,
  members = [],
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members?: { id: string; name: string; role: string }[];
  onCreate: (task: Task, detail: TaskDetail, input: TaskInput) => Promise<boolean>;
}) {
  const teamMembers = members ?? [];
  const [title, setTitle] = useState("");
  const [column, setColumn] = useState<ColumnId>("backlog");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [picId, setPicId] = useState("");
  const [teamIds, setTeamIds] = useState<string[]>([]);
  const [due, setDue] = useState("");
  const [description, setDescription] = useState("");

  const [saving, setSaving] = useState(false);

  // Blank the fields whenever the dialog opens.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setTitle("");
      setColumn("backlog");
      setPriority("Medium");
      setPicId(teamMembers[0]?.id ?? "");
      setTeamIds([]);
      setDue("");
      setDescription("");
    }
  }

  const toggleTeam = (id: string) =>
    setTeamIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const pic = teamMembers.find((m) => m.id === picId);
  const pickedTeam = teamIds.flatMap((id) => {
    const m = teamMembers.find((x) => x.id === id);
    return m && m.id !== picId ? [m] : [];
  });
  const columnLabel = COLUMNS.find((c) => c.id === column)?.name ?? "Backlog";
  const dueLabel = due
    ? new Date(`${due}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "";
  const valid = title.trim() !== "" && due !== "";

  const create = async () => {
    if (!valid || !pic || saving) return;
    setSaving(true);
    const id = crypto.randomUUID();
    const task: Task = {
      id,
      title: title.trim(),
      priority,
      due: `Due ${dueLabel}`,
      pic: pic.name,
      picRef: { initials: initialsOf(pic.name), tone: toneFor(0) },
      teamSize: 1 + pickedTeam.length,
      column,
    };
    const detail: TaskDetail = {
      ...task,
      status: columnLabel,
      created: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      dueFull: new Date(`${due}T00:00:00`).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      description: description.trim() || "No description yet.",
      comments: [],
      team: [
        { ref: { initials: initialsOf(pic.name), tone: toneFor(0) }, name: pic.name, role: pic.role, isPic: true, selected: true },
        ...teamMembers
          .filter((m) => m.id !== picId)
          .map((m) => ({
            ref: { initials: initialsOf(m.name), tone: toneFor(2) },
            name: m.name,
            role: m.role,
            isPic: false,
            selected: teamIds.includes(m.id),
          })),
      ],
    };
    try {
      // Dialog stays open until the parent confirms the row is saved + visible.
      const ok = await onCreate(task, detail, {
        title: title.trim(),
        description: description.trim(),
        priority,
        column,
        dueDate: due,
        picId,
        teamIds,
      });
      if (ok !== false) onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[600px] max-w-full">
        <ModalHeader title="New task" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">Create a task and place it on the board — PIC comes from your team.</p>
          <Field label="Task name">
            <WellInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Homepage hero polish" />
          </Field>
          <div className="flex gap-4">
            <Field label="Status" className="flex-1">
              <Select.Root value={column} onValueChange={(c) => setColumn(c as ColumnId)}>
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
              <Select.Root value={priority} onValueChange={(p) => setPriority(p as TaskPriority)}>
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
                    <span className="truncate">{pic?.name ?? "—"}</span>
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
                            <Avatar initials={initialsOf(m.name)} tone={toneFor(1)} size={22} />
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
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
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
              placeholder="What needs doing…"
            />
          </Field>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">Team · who works on it</span>
              {pickedTeam.length > 0 && (
                <span className="font-mono text-[11px] text-accent-strong">{pickedTeam.length} selected</span>
              )}
            </div>
            <Popover.Root>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  className="flex min-h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 py-2 text-left outline-none"
                >
                  <span className="truncate text-sm text-ink">
                    {pickedTeam.length === 0 ? "Optional — pick team members" : `${pickedTeam.length} member${pickedTeam.length > 1 ? "s" : ""} selected`}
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
                    const selected = isPic || teamIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        disabled={isPic}
                        onClick={() => toggleTeam(m.id)}
                        className={
                          "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left outline-none select-none transition-colors" +
                          (isPic ? " cursor-default opacity-60" : " cursor-pointer hover:bg-well")
                        }
                      >
                        <Avatar initials={initialsOf(m.name)} tone={toneFor(1)} size={22} />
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
            {pickedTeam.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {pickedTeam.map((m) => (
                  <span key={m.id} className="flex items-center gap-1.5 rounded-pill bg-accent-soft py-1 pr-1.5 pl-2.5">
                    <Avatar initials={initialsOf(m.name)} tone={toneFor(1)} size={20} />
                    <span className="text-[12.5px] font-medium text-accent-strong">{m.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${m.name}`}
                      onClick={() => toggleTeam(m.id)}
                      className="flex size-4 items-center justify-center rounded-full text-accent-strong transition-colors hover:bg-accent-soft/60"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" disabled={saving} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="h-9 gap-2 px-4" disabled={!valid || saving} onClick={create}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            {saving ? "Creating…" : "Create task"}
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
