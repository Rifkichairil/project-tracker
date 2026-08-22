"use client";

import { useState } from "react";
import { Check, ChevronDown, UserPlus, X } from "lucide-react";
import { Popover } from "radix-ui";
import { teamMembers } from "@/data/team";
import type { Contributor, Member } from "@/types";
import { Avatar } from "@/components/avatar";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

const toContributor = (m: Member): Contributor => ({
  initials: m.initials,
  tone: m.tone,
  name: m.name,
  role: m.role,
  hours: "0 h",
});

export function AddProjectMembersDialog({
  existing,
  open,
  onOpenChange,
  onConfirm,
}: {
  existing: Contributor[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (added: Contributor[], removed: string[]) => void;
}) {
  const [picked, setPicked] = useState<Member[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);

  // Blank the selection whenever the dialog opens.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setPicked([]);
      setRemoved([]);
    }
  }

  const existingNames = new Set(existing.map((c) => c.name));

  const toggle = (m: Member) => {
    if (existingNames.has(m.name)) {
      // Already on the project — toggling marks them for removal (or undoes it).
      setRemoved((r) => (r.includes(m.name) ? r.filter((n) => n !== m.name) : [...r, m.name]));
    } else {
      setPicked((p) => (p.some((x) => x.id === m.id) ? p.filter((x) => x.id !== m.id) : [...p, m]));
    }
  };

  const changes = picked.length + removed.length;

  const confirm = () => {
    onOpenChange(false);
    onConfirm(
      picked.map(toContributor),
      removed,
    );
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[560px] max-w-full">
        <ModalHeader title="Add members" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">
            Manage this project&apos;s team — check members to add, uncheck existing ones to remove them.
          </p>
          <Popover.Root>
            <Popover.Trigger asChild>
              <button
                type="button"
                className="flex min-h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 py-2 text-left outline-none"
              >
                <span className="truncate text-sm text-ink">
                  {picked.length === 0
                    ? "Select members…"
                    : `${picked.length} member${picked.length > 1 ? "s" : ""} selected`}
                </span>
                <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="start"
                sideOffset={4}
                className="z-50 w-(--radix-popover-trigger-width) rounded-md border border-line bg-surface p-1.5 shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
              >
                {teamMembers.map((m) => {
                  const selected = picked.some((x) => x.id === m.id);
                  const onProject = existingNames.has(m.name);
                  const markedForRemoval = removed.includes(m.name);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggle(m)}
                      className={
                        "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left outline-none select-none transition-colors cursor-pointer hover:bg-well"
                      }
                    >
                      <Avatar
                        initials={m.initials}
                        tone={markedForRemoval ? "neutral" : m.tone}
                        size={28}
                        className={markedForRemoval ? "opacity-50 line-through" : undefined}
                      />
                      <div className="grid flex-1 gap-0.5">
                        <span className={"text-sm text-ink" + (markedForRemoval ? " line-through opacity-50" : "")}>
                          {m.name}
                        </span>
                        <span className="font-mono text-[11px] text-ink-muted">{m.role}</span>
                      </div>
                      {markedForRemoval && (
                        <span className="rounded-pill bg-danger-soft px-2 py-0.5 font-mono text-[9px] uppercase text-danger">
                          Remove
                        </span>
                      )}
                      {!markedForRemoval && onProject && (
                        <Check className="size-4 shrink-0 text-accent-strong" />
                      )}
                      {!onProject && selected && <Check className="size-4 shrink-0 text-accent-strong" />}
                    </button>
                  );
                })}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
          {picked.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {picked.map((m) => (
                <span
                  key={m.id}
                  className="flex items-center gap-1.5 rounded-pill bg-accent-soft py-1 pr-1.5 pl-2.5"
                >
                  <Avatar initials={m.initials} tone={m.tone} size={20} />
                  <span className="text-[12.5px] font-medium text-accent-strong">{m.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${m.name}`}
                    onClick={() => toggle(m)}
                    className="flex size-4 items-center justify-center rounded-full text-accent-strong transition-colors hover:bg-accent-soft/60"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="h-9 gap-2 px-4"
            disabled={changes === 0}
            onClick={confirm}
          >
            <UserPlus className="size-4" />
            {picked.length > 0 && removed.length === 0 && `Add ${picked.length} member${picked.length === 1 ? "" : "s"}`}
            {picked.length === 0 && removed.length > 0 && `Remove ${removed.length} member${removed.length === 1 ? "" : "s"}`}
            {picked.length > 0 && removed.length > 0 && `Update team (+${picked.length}/−${removed.length})`}
            {changes === 0 && "No changes"}
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
