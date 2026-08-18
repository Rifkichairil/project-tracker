"use client";

import { Calendar, Check, ChevronDown } from "lucide-react";
import type { TaskDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EditTaskDialog({
  open,
  onOpenChange,
  task,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: TaskDetail | null;
}) {
  const pic = (task?.team.find((m) => m.isPic) ?? task?.team[0])!;
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      {task && (
        <div className="w-[600px] max-w-full">
          <ModalHeader title="Edit task" onClose={() => onOpenChange(false)} />
          <div className="grid gap-5 px-6 pb-6">
            <p className="text-[13.5px] text-ink-2">Update the task details, its column, and who works on it.</p>
            <Field label="Task name">
              <WellInput defaultValue={task.title} />
            </Field>
            <div className="flex gap-4">
              <Field label="Status" className="flex-1">
                <div className="flex h-10 items-center rounded-md bg-well px-3">
                  <span className="mr-2.5 size-2 rounded-full bg-accent-strong" />
                  <span className="text-sm text-ink">{task.status}</span>
                  <span className="flex-1" />
                  <ChevronDown className="size-[15px] text-ink-2" />
                </div>
              </Field>
              <Field label="Priority" className="flex-1">
                <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
                  <span className="text-sm text-ink">{task.priority}</span>
                  <ChevronDown className="size-[15px] text-ink-2" />
                </div>
              </Field>
            </div>
            <div className="flex gap-4">
              <Field label="PIC · person in charge" className="flex-1">
                <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                  <Avatar initials={pic.ref.initials} tone={pic.ref.tone} size={22} />
                  <span className="truncate text-sm text-ink">{pic.name}</span>
                  <span className="flex-1" />
                  <ChevronDown className="size-[15px] text-ink-2" />
                </div>
              </Field>
              <Field label="Due date" className="flex-1">
                <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                  <Calendar className="size-[15px] text-ink-2" />
                  <span className="text-[13.5px] text-ink">{task.dueFull}</span>
                </div>
              </Field>
            </div>
            <Field label="Description">
              <WellTextarea className="min-h-[52px]" defaultValue={task.description} />
            </Field>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">Team · who works on it</span>
                <span className="font-mono text-[11px] text-accent-strong">
                  {task.team.filter((m) => m.selected).length} selected
                </span>
              </div>
              {task.team.map((m) => (
                <div key={m.name} className="flex items-center gap-3 rounded-md bg-well px-3 py-2">
                  <Avatar initials={m.ref.initials} tone={m.ref.tone} size={22} />
                  <div className="grid min-w-0 flex-1">
                    <span className="truncate text-[13.5px] text-ink">{m.name}</span>
                    <span className="truncate font-mono text-[10.5px] text-ink-muted">{m.role}</span>
                  </div>
                  {m.isPic && (
                    <span className="rounded-pill bg-sage-soft px-2 py-0.5 font-mono text-[9px] uppercase text-sage">PIC</span>
                  )}
                  <span
                    className={cn(
                      "flex size-[18px] items-center justify-center rounded-[4px]",
                      m.selected ? "bg-accent-strong" : "bg-transparent ring-1 ring-line",
                    )}
                  >
                    {m.selected && <Check className="size-3 text-on-accent" />}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <ModalFooter>
            <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <span className="flex-1" />
            <Button className="h-9 gap-2 px-4" onClick={() => onOpenChange(false)}>
              <Check className="size-4" />
              Save changes
            </Button>
          </ModalFooter>
        </div>
      )}
    </Modal>
  );
}
