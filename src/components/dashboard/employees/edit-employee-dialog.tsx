"use client";

import { Check, ChevronDown, Eye } from "lucide-react";
import { Field, WellInput } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

const ROLES = [
  { name: "Admin", desc: "Full access · manage team & approvals" },
  { name: "Manager", desc: "Approve entries · manage projects" },
  { name: "Member", desc: "Log and view own time" },
];

export function EditEmployeeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[560px] max-w-full">
        <ModalHeader title="Edit employee" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">Update details and access for this team member.</p>
          <div className="flex gap-4">
            <Field label="Full name" className="flex-1">
              <WellInput defaultValue="Priya Nair" />
            </Field>
            <Field label="Email" className="flex-1">
              <WellInput defaultValue="priya@studio.co" />
            </Field>
          </div>
          <Field label="Password" hint="Leave blank to keep current">
            <div className="flex h-10 items-center rounded-md bg-well px-3">
              <input type="password" defaultValue="••••••••••" className="w-full bg-transparent text-sm text-ink outline-none" />
              <Eye className="size-4 shrink-0 text-ink-muted" />
            </div>
          </Field>
          <div className="grid gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Role · controls login access</span>
            <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
              <span className="text-sm text-ink">Member</span>
              <ChevronDown className="size-[15px] text-ink-2" />
            </div>
            <div className="grid gap-1 rounded-lg bg-surface p-2 shadow-lg ring-1 ring-line">
              {ROLES.map((r) => (
                <div key={r.name} className={`flex items-center justify-between gap-4 rounded-md px-3 py-2 ${r.name === "Member" ? "bg-accent-soft" : ""}`}>
                  <div className="grid gap-0.5">
                    <span className={`text-sm ${r.name === "Member" ? "text-accent-strong" : "text-ink"}`}>{r.name}</span>
                    <span className={`font-mono text-[11.5px] ${r.name === "Member" ? "text-accent-strong" : "text-ink-muted"}`}>{r.desc}</span>
                  </div>
                  {r.name === "Member" && <Check className="size-[15px] text-accent-strong" />}
                </div>
              ))}
            </div>
          </div>
          <Field label="Status">
            <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
              <span className="text-sm text-ink">Active</span>
              <ChevronDown className="size-[15px] text-ink-muted" />
            </div>
          </Field>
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
    </Modal>
  );
}
