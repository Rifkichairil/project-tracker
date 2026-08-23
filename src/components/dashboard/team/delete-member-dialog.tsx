"use client";

import { AlertTriangle } from "lucide-react";
import type { Member } from "@/types";
import { Modal, ModalFooter } from "@/components/modal";
import { Button } from "@/components/ui/button";

export function DeleteMemberDialog({
  member,
  open,
  onOpenChange,
  onConfirm,
}: {
  member: Member | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      {member && (
        <div className="w-[440px] max-w-full">
          <div className="grid justify-items-center gap-4 px-8 pt-8 pb-6 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-danger-soft">
              <AlertTriangle className="size-[18px] text-danger" />
            </span>
            <div className="grid gap-1.5">
              <h2 className="font-heading text-[22px] font-semibold text-ink">Delete this member?</h2>
              <p className="text-sm text-ink-2">
                This will permanently remove <strong>{member.name}</strong> from the team. This action cannot be undone.
              </p>
            </div>
            <div className="grid w-full gap-0.5 rounded-md bg-well px-4 py-3 text-left">
              <span className="text-sm text-ink">{member.name}</span>
              <span className="font-mono text-[11.5px] text-ink-muted">
                {member.email} · {member.role}
              </span>
            </div>
          </div>
          <ModalFooter>
            <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <span className="flex-1" />
            <Button className="h-9 bg-danger px-4 text-on-danger hover:bg-danger/85" onClick={onConfirm}>
              Delete Member
            </Button>
          </ModalFooter>
        </div>
      )}
    </Modal>
  );
}
