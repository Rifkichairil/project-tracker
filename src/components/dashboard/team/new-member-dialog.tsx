"use client";

import { useState } from "react";
import { Check, ChevronDown, KeyRound, Loader2, Mail, Send } from "lucide-react";
import { Select } from "radix-ui";
import { Field, WellInput } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { ROLES, type Role } from "@/types";

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  Admin: "Full access · manage team & approvals",
  Manager: "Approve entries · manage projects",
  "Project Manager": "Lead projects · review time",
  Sales: "Submit project approvals",
  Finance: "Review budgets & costs",
  "General Manager": "Final operations review",
  Direktur: "Grant final approval",
  Member: "Work on assigned projects",
};

const selectContentClass =
  "z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

export function NewMemberDialog({
  open,
  onOpenChange,
  onInvite,
  inviting = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInvite: (name: string, email: string, role: Role) => void | Promise<boolean>;
  inviting?: boolean;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Sales");

  // Blank the fields whenever the dialog opens.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setName("");
      setEmail("");
      setRole("Sales");
    }
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[560px] max-w-full">
        <ModalHeader title="Add member" onClose={() => onOpenChange(false)} />
        <div className="grid gap-5 px-6 pb-6">
          <p className="text-[13.5px] text-ink-2">
            Add a team member — they&apos;ll receive an invite email with a setup code.
          </p>
          <Field label="Full name">
            <WellInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ada Monroe" />
          </Field>
          <Field label="Email">
            <WellInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. ada@studio.co" />
          </Field>
          <div className="grid gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Role · controls login access</span>
            <Select.Root value={role} onValueChange={(r) => setRole(r as Role)}>
              <Select.Trigger className="flex h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 text-sm text-ink outline-none">
                <Select.Value placeholder="Select a role" />
                <Select.Icon>
                  <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                  <Select.Viewport className="max-h-[280px]">
                    {ROLES.map((r) => (
                      <Select.Item
                        key={r}
                        value={r}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                      >
                        <div className="grid gap-0.5">
                          <Select.ItemText>{r}</Select.ItemText>
                          <span className="font-mono text-[11.5px] text-ink-muted">{ROLE_DESCRIPTIONS[r]}</span>
                        </div>
                        <Select.ItemIndicator>
                          <Check className="size-4 text-accent-strong" />
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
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
            disabled={inviting || !name.trim() || !email.trim()}
            onClick={async () => {
              // Dialog stays open until the parent confirms the member is in the list.
              if ((await onInvite(name, email, role)) !== false) onOpenChange(false);
            }}
          >
            {inviting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {inviting ? "Inviting…" : "Invite member"}
          </Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}
