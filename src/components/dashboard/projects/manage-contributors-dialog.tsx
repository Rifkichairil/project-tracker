"use client";

import { useState } from "react";
import { Loader2, Search, Trash2, UserPlus, Undo2 } from "lucide-react";
import type { Contributor } from "@/types";
import { Avatar } from "@/components/avatar";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function ManageContributorsDialog({
  contributors,
  open,
  onOpenChange,
  onRemove,
  onAddMembers,
}: {
  contributors: Contributor[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (names: string[]) => void | Promise<boolean>;
  onAddMembers: () => void;
}) {
  const [query, setQuery] = useState("");
  const [pendingRemovals, setPendingRemovals] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  // Blank the selection whenever the dialog opens (fresh open = fresh start).
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setQuery("");
      setPendingRemovals([]);
    }
  }

  const q = query.trim().toLowerCase();
  const visible = q
    ? contributors.filter(
        (c) => c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q),
      )
    : contributors;

  const toggleRemove = (name: string) =>
    setPendingRemovals((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );

  const confirm = async () => {
    if (busy) return;
    if (pendingRemovals.length === 0) {
      onOpenChange(false);
      return;
    }
    // Local state only — fake delay so the spinner reads, then commit.
    setBusy(true);
    await sleep(600);
    onRemove(pendingRemovals);
    setPendingRemovals([]);
    onOpenChange(false);
    setBusy(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[480px] max-w-full">
        <ModalHeader title="Contributors" onClose={() => onOpenChange(false)} />
        <div className="grid gap-4 px-6 pb-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-ink/10 bg-well px-3">
              <Search className="size-[15px] shrink-0 text-ink-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search contributors"
                placeholder="Search contributors…"
                className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
              />
            </div>
            <span className="font-mono text-[11px] whitespace-nowrap text-ink-muted">
              {visible.length} of {contributors.length}
            </span>
          </div>
          <div className="grid max-h-[40vh] overflow-y-auto">
            {visible.length === 0 && (
              <p className="px-1 py-4 text-center text-[13.5px] text-ink-muted">
                No contributors match “{query}”.
              </p>
            )}
            {visible.map((c) => {
              const marked = pendingRemovals.includes(c.name);
              return (
                <div
                  key={c.name}
                  className="group flex items-center gap-2.5 border-b border-line px-1 py-2.5 last:border-b-0"
                >
                  <Avatar
                    initials={c.initials}
                    tone={marked ? "neutral" : c.tone}
                    size={28}
                    className={marked ? "opacity-40 line-through" : undefined}
                  />
                  <span
                    className={`truncate text-sm ${marked ? "text-ink-muted line-through" : "text-ink"}`}
                  >
                    {c.name}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">{c.role}</span>
                  <span className="flex-1" />
                  <span className="font-mono text-xs text-ink-2">{c.hours}</span>
                  {marked ? (
                    <button
                      type="button"
                      aria-label={`Undo remove ${c.name}`}
                      onClick={() => toggleRemove(c.name)}
                      className="flex size-7 shrink-0 items-center justify-center rounded-md text-ink-muted outline-none hover:bg-well hover:text-ink"
                    >
                      <Undo2 className="size-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Remove ${c.name}`}
                      onClick={() => toggleRemove(c.name)}
                      className="flex size-7 shrink-0 items-center justify-center rounded-md text-ink-muted opacity-0 transition-opacity outline-none hover:bg-danger-soft hover:text-danger focus-visible:opacity-100 group-hover:opacity-100"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {pendingRemovals.length > 0 && (
            <p className="px-1 text-[12.5px] text-ink-muted">
              {pendingRemovals.length} contributor{pendingRemovals.length === 1 ? "" : "s"} marked for
              removal — click <span className="font-mono text-[11px] text-ink-2">Undo</span> or confirm below.
            </p>
          )}
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 gap-1.5 px-4" onClick={onAddMembers}>
            <UserPlus className="size-4" />
            Add members
          </Button>
          <Button
            className="h-9 gap-2 px-4"
            variant={pendingRemovals.length > 0 ? "destructive" : "default"}
            disabled={busy}
            onClick={confirm}
          >
            {pendingRemovals.length > 0 && busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : null}
            {busy
              ? `Removing…`
              : pendingRemovals.length > 0
                ? `Remove ${pendingRemovals.length} contributor${pendingRemovals.length === 1 ? "" : "s"}`
                : "Done"}
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}