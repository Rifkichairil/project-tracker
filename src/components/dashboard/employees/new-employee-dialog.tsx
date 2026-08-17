"use client";

import { ChevronDown, KeyRound, Mail, Send } from "lucide-react";
import { useState } from "react";
import { Field, WellInput } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";

export function NewEmployeeDialog({
  open,
  onOpenChange,
  onInvite,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInvite: (name: string, email: string) => void;
}) {
  const [name, setName] = useState("Ada Monroe");
  const [email, setEmail] = useState("ada@studio.co");

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[560px] max-w-full">
        <ModalHeader title="New employee" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">
            Add a team member — they&apos;ll receive an invite email with a setup code.
          </p>
          <Field label="Full name">
            <WellInput value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email">
            <WellInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <div className="grid gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Role · controls login access</span>
            <div className="flex h-10 items-center justify-between rounded-md bg-well px-3">
              <span className="text-sm text-ink">Member</span>
              <ChevronDown className="size-[15px] text-ink-2" />
            </div>
          </div>
          <div className="flex items-start gap-2">
            <KeyRound className="mt-0.5 size-[13px] shrink-0 text-ink-muted" />
            <span className="text-[12.5px] text-ink-2">
              Log and view own time · access starts after the invite is accepted.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Mail className="mt-0.5 size-[14px] shrink-0 text-ink-muted" />
            <span className="text-[12.5px] text-ink-2">
              An email with a unique setup code will be sent to this address.
            </span>
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <span className="flex-1" />
          <Button
            className="h-9 gap-2 px-4"
            onClick={() => {
              onOpenChange(false);
              onInvite(name, email);
            }}
          >
            <Send className="size-4" />
            Invite employee
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
