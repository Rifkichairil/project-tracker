"use client";

import { Check, ChevronDown, Pencil, Send, Trash2, X } from "lucide-react";
import type { TaskDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { Modal, ModalFooter } from "@/components/modal";
import { Button } from "@/components/ui/button";

const PRIO_BADGE: Record<string, string> = {
  High: "bg-danger-soft text-danger",
  Medium: "bg-well text-ink-2",
  Low: "bg-sage-soft text-sage",
};

export function TaskDetailDialog({
  open,
  onOpenChange,
  task,
  onEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: TaskDetail | null;
  onEdit: () => void;
}) {
  const pic = (task?.team.find((m) => m.isPic) ?? task?.team[0])!;
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      {task && (
        <div className="w-[640px] max-w-full">
          <div className="flex items-center justify-between px-6 pt-6 pb-4">
            <span className={`rounded-pill px-2.5 py-1 text-[10px] font-medium ${PRIO_BADGE[task.priority]}`}>
              {task.priority}
            </span>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close"
              className="flex size-[34px] items-center justify-center rounded-md bg-well text-ink-2 hover:text-ink"
            >
              <X className="size-[15px]" />
            </button>
          </div>
          <div className="grid gap-5 px-6 pb-6">
            <div className="grid gap-1">
              <h2 className="font-heading text-[25px] font-semibold text-ink">{task.title}</h2>
              <span className="font-mono text-[11.5px] text-ink-muted">
                {task.id.toUpperCase()} · {task.status} · created {task.created}
              </span>
            </div>
            <div className="grid gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Status · kanban column</span>
              <div className="flex h-10 items-center rounded-md bg-well px-3">
                <span className="mr-2.5 size-2 rounded-full bg-accent-strong" />
                <span className="text-sm text-ink">{task.status}</span>
                <span className="flex-1" />
                <span className="font-mono text-[11px] text-ink-muted">move to update the board</span>
                <ChevronDown className="ml-2 size-[15px] text-ink-2" />
              </div>
            </div>
            <div className="grid gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Description</span>
              <p className="text-sm leading-relaxed text-ink-2">{task.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2 rounded-md bg-well p-3.5">
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">PIC · person in charge</span>
                <div className="flex items-center gap-2.5">
                  <Avatar initials={pic.ref.initials} tone={pic.ref.tone} size={26} />
                  <div className="grid">
                    <span className="text-[13px] text-ink">{pic.name}</span>
                    <span className="font-mono text-[10.5px] text-ink-muted">{pic.role}</span>
                  </div>
                </div>
              </div>
              <div className="grid gap-2 rounded-md bg-well p-3.5">
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">Team · {task.team.filter((m) => m.selected).length} members</span>
                <div className="flex items-center gap-2.5">
                  {task.team.slice(0, 2).map((m) => (
                    <Avatar key={m.name} initials={m.ref.initials} tone={m.ref.tone} size={26} />
                  ))}
                  <span className="text-[12.5px] text-ink-2">{task.team.slice(0, 2).map((m) => m.name.split(" ")[0] + " " + m.name.split(" ")[1][0] + ".").join(" · ")}</span>
                </div>
              </div>
            </div>
            <div className="grid gap-3">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Comments · {task.comments.length}</span>
              {task.comments.map((c) => (
                <div key={c.author} className="flex gap-3">
                  <Avatar initials={c.initials} tone={c.tone} size={24} />
                  <div className="grid flex-1 gap-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[12.5px] font-medium text-ink">{c.author}</span>
                      <span className="font-mono text-[10.5px] text-ink-muted">{c.time}</span>
                    </div>
                    <p className="text-[13px] text-ink-2">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex h-10 items-center rounded-md bg-well px-3">
              <input placeholder="Add a comment…" className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted" />
              <Button className="h-7 gap-1.5 px-3 text-[13px]">
                <Send className="size-3.5" />
                Post
              </Button>
            </div>
          </div>
          <ModalFooter>
            <Button variant="secondary" className="h-9 gap-2 px-4 bg-transparent text-danger hover:bg-danger-soft/60">
              <Trash2 className="size-4" />
              Delete
            </Button>
            <span className="flex-1" />
            <Button
              variant="secondary"
              className="h-9 gap-2 px-4"
              onClick={() => {
                onOpenChange(false);
                onEdit();
              }}
            >
              <Pencil className="size-4" />
              Edit task
            </Button>
            <Button className="h-9 gap-2 px-4" onClick={() => onOpenChange(false)}>
              <Check className="size-4" />
              Move to Done
            </Button>
          </ModalFooter>
        </div>
      )}
    </Modal>
  );
}
