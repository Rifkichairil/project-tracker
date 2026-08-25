"use client";

import { useState } from "react";
import { FolderPlus, Loader2, X } from "lucide-react";
import { Combobox } from "@/components/ui/combobox";
import { initialsOf } from "@/lib/member-display";
import type { AvatarTone } from "@/types";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Avatar } from "@/components/avatar";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

export interface NewProjectPayload {
  name: string;
  client: string;
  description?: string;
  startDate: string;
  endDate: string;
  managerId: string;
  memberIds: string[];
}

export function NewProjectDialog({
  open,
  onOpenChange,
  members,
  creating = false,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members: { id: string; name: string; role: string }[];
  creating?: boolean;
  /** Returns false when creation failed — the dialog stays open for a retry. */
  onCreate: (payload: NewProjectPayload) => void | Promise<boolean>;
}) {
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [description, setDescription] = useState("");
  const [managerId, setManagerId] = useState(members[0]?.id ?? "");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Blank the fields whenever the dialog opens.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setName("");
      setClient("");
      setDescription("");
      setManagerId(members[0]?.id ?? "");
      setStart("");
      setEnd("");
      setSelectedIds([]);
    }
  }

  const byId = (id: string) => members.find((m) => m.id === id);
  const manager = byId(managerId);
  const addableItems = members
    .filter((m) => m.id !== managerId && !selectedIds.includes(m.id))
    .map((m) => ({ value: m.id, label: m.name, hint: m.role }));
  const memberItems = members.map((m) => ({ value: m.id, label: `${m.name} · ${m.role}` }));
  const valid = name.trim() !== "" && client.trim() !== "" && start !== "" && end !== "" && end > start && !!manager;

  const create = async () => {
    if (!valid || !manager || creating) return;
    // Dialog stays open until the parent confirms the project is in the list.
    const ok = await onCreate({
      name: name.trim(),
      client: client.trim(),
      description: description.trim() || undefined,
      startDate: start,
      endDate: end,
      managerId,
      memberIds: selectedIds,
    });
    if (ok !== false) onOpenChange(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[600px] max-w-full">
        <ModalHeader title="New project" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">Set up a project, its timeline, and the contributing team.</p>
          <Field label="Project name">
            <WellInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Website refresh" />
          </Field>
          <div className="flex gap-4">
            <Field label="Client" className="flex-1">
              <WellInput value={client} onChange={(e) => setClient(e.target.value)} placeholder="e.g. Acme Studio" />
            </Field>
            <Field label="Project manager" className="flex-1">
              <Combobox
                items={memberItems}
                value={managerId || null}
                placeholder="Select a manager"
                onSelect={(id) => {
                  if (id === null) return;
                  setManagerId(id);
                  setSelectedIds((ids) => ids.filter((x) => x !== id));
                }}
              />
            </Field>
          </div>
          <div className="flex gap-4">
            <Field label="Start date" className="flex-1">
              <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                <input
                  type="date"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  aria-label="Start date"
                  className="w-full bg-transparent text-sm text-ink outline-none"
                />
              </div>
            </Field>
            <Field label="End date" hint={end && start && end <= start ? "must be after start" : undefined} className="flex-1">
              <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                <input
                  type="date"
                  value={end}
                  min={start || undefined}
                  onChange={(e) => setEnd(e.target.value)}
                  aria-label="End date"
                  className="w-full bg-transparent text-sm text-ink outline-none"
                />
              </div>
            </Field>
          </div>
          <Field label="Description">
            <WellTextarea
              className="min-h-[56px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project about?"
            />
          </Field>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Team · contributors</span>
              <Combobox
                items={addableItems}
                selected={selectedIds}
                onToggle={(id) => setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))}
                placeholder="Add member…"
                triggerClassName="flex h-8 items-center gap-1.5 rounded-md border border-ink/10 bg-surface px-2.5 text-[13px] text-accent-strong outline-none disabled:opacity-50"
                contentClassName="w-[300px]"
                disabled={addableItems.length === 0}
              />
            </div>
            {manager && (
              <MemberRow id={manager.id} name={manager.name} role={manager.role} tone="accent" fixed />
            )}
            {selectedIds.map((id) => {
              const m = byId(id)!;
              return (
                <MemberRow
                  key={id}
                  id={m.id}
                  name={m.name}
                  role={m.role}
                  tone="sage"
                  onRemove={() => setSelectedIds((ids) => ids.filter((x) => x !== id))}
                />
              );
            })}
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <span className="flex-1" />
          <Button className="h-9 gap-2 px-4" disabled={!valid || creating} onClick={create}>
            {creating ? <Loader2 className="size-4 animate-spin" /> : <FolderPlus className="size-4" />}
            {creating ? "Creating…" : "Create project"}
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}

function MemberRow({
  name,
  role,
  tone,
  fixed = false,
  onRemove,
}: {
  id: string;
  name: string;
  role: string;
  tone: AvatarTone;
  fixed?: boolean;
  onRemove?: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-well px-3 py-2">
      <Avatar initials={initialsOf(name)} tone={tone} size={24} />
      <span className="flex-1 text-sm text-ink">{name}</span>
      <span className="font-mono text-[11px] text-ink-muted">{role}</span>
      {fixed && <span className="font-mono text-[10.5px] uppercase tracking-wide text-accent-strong">Manager</span>}
      {!fixed && onRemove && (
        <button onClick={onRemove} aria-label={`Remove ${name}`} className="text-ink-muted transition-colors hover:text-danger">
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
