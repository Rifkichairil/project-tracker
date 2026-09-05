"use client";

import { useState } from "react";
import { Check, ChevronDown, Loader2, Search, UserPlus, X } from "lucide-react";
import { Popover } from "radix-ui";
import type { Contributor } from "@/types";
import { Avatar } from "@/components/avatar";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { initialsOf, toneFor } from "@/lib/member-display";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A team member as loaded from `GET /api/team/members` (DB rows, real ids). */
interface TeamRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

export function AddProjectMembersDialog({
  existing,
  open,
  onOpenChange,
  onConfirm,
}: {
  existing: Contributor[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (added: TeamRow[], removed: string[]) => void | Promise<boolean>;
}) {
  const [members, setMembers] = useState<TeamRow[]>([]);
  const [picked, setPicked] = useState<TeamRow[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);

  // Fetch the DB team list + blank selection whenever the dialog opens.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setQuery("");
      setPicked([]);
      setRemoved([]);
      (async () => {
        try {
          const res = await fetch("/api/team/members");
          if (!res.ok) return;
          const data = (await res.json()) as { members: TeamRow[] };
          setMembers(data.members);
        } catch {
          // silent — select list stays empty; the toast surfaces on confirm
        }
      })();
    }
  }

  const existingIds = new Set(
    existing
      .map((c) => members.find((m) => m.name === c.name)?.id)
      .filter(Boolean) as string[],
  );

  const q = query.trim().toLowerCase();
  const visible = q
    ? members.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q),
      )
    : members;

  const toggle = (m: TeamRow) => {
    if (existingIds.has(m.id)) {
      // Already on the project — toggling marks them for removal (or undoes it).
      setRemoved((r) => (r.includes(m.name) ? r.filter((n) => n !== m.name) : [...r, m.name]));
    } else {
      setPicked((p) => (p.some((x) => x.id === m.id) ? p.filter((x) => x.id !== m.id) : [...p, m]));
    }
  };

  const changes = picked.length + removed.length;

  const confirm = async () => {
    if (busy) return;
    // Local selection only — fake delay so the spinner reads, then hand off.
    setBusy(true);
    await sleep(600);
    onOpenChange(false);
    onConfirm(picked, removed);
    setBusy(false);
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
            <Popover.Trigger
              asChild
              className="flex min-h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 py-2 text-left outline-none"
            >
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
                <div className="mb-1 flex items-center gap-2 rounded-md bg-well px-2.5 py-1.5">
                  <Search className="size-[14px] shrink-0 text-ink-muted" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search members"
                    placeholder="Search members…"
                    className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted"
                  />
                </div>
                <div className="grid max-h-[320px] overflow-y-auto">
                  {visible.map((m) => {
                    const selected = picked.some((x) => x.id === m.id);
                    const onProject = existingIds.has(m.id);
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
                          initials={initialsOf(m.name)}
                          tone={markedForRemoval ? "neutral" : toneFor(0)}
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
                  {visible.length === 0 && (
                    <p className="px-2.5 py-3 text-[13px] text-ink-muted">No members match “{query}”.</p>
                  )}
                </div>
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
                  <Avatar initials={initialsOf(m.name)} tone={toneFor(0)} size={20} />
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
            disabled={changes === 0 || busy}
            onClick={confirm}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
            {busy
              ? "Updating team…"
              : picked.length > 0 && removed.length === 0
                ? `Add ${picked.length} member${picked.length === 1 ? "" : "s"}`
                : picked.length === 0 && removed.length > 0
                  ? `Remove ${removed.length} member${removed.length === 1 ? "" : "s"}`
                  : picked.length > 0 && removed.length > 0
                    ? `Update team (+${picked.length}/−${removed.length})`
                    : "No changes"}
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}