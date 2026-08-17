"use client";

import { Calendar, ChevronDown, Clock } from "lucide-react";
import { Field, WellInput, WellTextarea } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

export function NewEntryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[640px] max-w-full">
        <ModalHeader title="New time sheet entry" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">
            Log time for a project — duration is calculated from start and end.
          </p>
          <Field label="Date">
            <div className="flex h-10 items-center gap-2.5 rounded-md bg-well px-3">
              <Calendar className="size-[15px] shrink-0 text-ink-2" />
              <span className="text-sm text-ink">Tuesday, October 15</span>
            </div>
          </Field>
          <Field label="Project">
            <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
              <span className="truncate text-sm text-ink">Acme Studio — Website refresh</span>
              <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
            </div>
          </Field>
          <Field label="Description">
            <WellTextarea defaultValue="Wireframes and homepage copy for the refresh — see the latest notes." />
          </Field>
          <div className="flex gap-4">
            <Field label="Start" className="flex-1">
              <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
                <span className="font-mono text-sm text-ink">09:00</span>
                <ChevronDown className="size-[15px] text-ink-muted" />
              </div>
            </Field>
            <Field label="End" className="flex-1">
              <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
                <span className="font-mono text-sm text-ink">17:30</span>
                <ChevronDown className="size-[15px] text-ink-muted" />
              </div>
            </Field>
          </div>
          <div className="flex items-center gap-2.5 rounded-md bg-accent-soft px-3.5 py-3">
            <Clock className="size-4 shrink-0 text-accent-strong" />
            <span className="font-heading text-lg font-semibold text-accent-strong">8.5 hours</span>
            <span className="flex-1" />
            <span className="font-mono text-[11px] text-ink-2">09:00 – 17:30 · auto-calculated</span>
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
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Save as Draft
          </Button>
          <Button className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Save Entry
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
