"use client";

import { Check } from "lucide-react";
import { Modal, ModalFooter } from "@/components/modal";
import { Button } from "@/components/ui/button";

export function InviteSentDialog({
  open,
  onOpenChange,
  name,
  email,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  email: string;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[560px] max-w-full">
        <div className="grid justify-items-center gap-4 px-8 pt-8 pb-6 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-sage-soft">
            <Check className="size-[18px] text-sage" />
          </span>
          <div className="grid gap-1.5">
            <h2 className="font-heading text-2xl font-semibold text-ink">Invite sent</h2>
            <p className="text-sm text-ink-2">
              An email with a unique setup code is on its way to {email}. Once they enter the code,
              they&apos;ll create their password and sign in.
            </p>
          </div>
          <div className="grid w-full gap-0.5 rounded-md bg-well px-4 py-3 text-left">
            <span className="text-sm text-ink">
              {name} · {email}
            </span>
            <span className="font-mono text-[11.5px] text-ink-muted">Member · Invited · code valid for 24 hours</span>
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Resend email
          </Button>
          <span className="flex-1" />
          <Button className="h-9 px-4" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
