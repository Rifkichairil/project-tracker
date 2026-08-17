"use client";

import { Calendar, Check, ChevronDown, FolderPlus, UserPlus } from "lucide-react";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Avatar } from "@/components/avatar";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

const MEMBERS = [
  { name: "Ada Monroe", role: "Admin", initials: "AM", tone: "accent" as const },
  { name: "Jonas Weber", role: "Manager", initials: "JW", tone: "sage" as const },
  { name: "Priya Nair", role: "Member", initials: "PN", tone: "slate" as const },
];

export function NewProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[600px] max-w-full">
        <ModalHeader title="New project" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">Set up a project, its timeline, and the contributing team.</p>
          <Field label="Project name">
            <WellInput defaultValue="Acme Studio — Website refresh" />
          </Field>
          <div className="flex gap-4">
            <Field label="Client" className="flex-1">
              <WellInput defaultValue="Acme Studio" />
            </Field>
            <Field label="Project manager" className="flex-1">
              <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
                <span className="truncate text-sm text-ink">Jonas Weber · Manager</span>
                <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
              </div>
            </Field>
          </div>
          <div className="flex gap-4">
            <Field label="Start date" className="flex-1">
              <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                <Calendar className="size-[15px] shrink-0 text-ink-2" />
                <span className="text-sm text-ink">14 Oct 2024</span>
              </div>
            </Field>
            <Field label="End date · ≈10 weeks" className="flex-1">
              <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
                <Calendar className="size-[15px] shrink-0 text-ink-2" />
                <span className="text-sm text-ink">20 Dec 2024</span>
              </div>
            </Field>
          </div>
          <Field label="Description">
            <WellTextarea
              className="min-h-[56px]"
              defaultValue="Refresh the Acme Studio website — new pages, brand updates, and a component library."
            />
          </Field>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Team · contributors</span>
              <Button variant="secondary" className="h-7 gap-1.5 px-2.5 text-[13px] text-accent-strong">
                <UserPlus className="size-4" />
                Add member
              </Button>
            </div>
            {MEMBERS.map((m) => (
              <div key={m.name} className="flex items-center gap-3 rounded-md bg-well px-3 py-2">
                <span className="flex size-[18px] items-center justify-center rounded-[4px] bg-accent-strong">
                  <Check className="size-3 text-on-accent" />
                </span>
                <Avatar initials={m.initials} tone={m.tone} size={24} />
                <span className="flex-1 text-sm text-ink">{m.name}</span>
                <span className="font-mono text-[11px] text-ink-muted">{m.role}</span>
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
            <FolderPlus className="size-4" />
            Create project
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
