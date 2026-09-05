"use client";

import { useState } from "react";
import { Check, ChevronDown, Eye, Loader2 } from "lucide-react";
import { Select } from "radix-ui";
import { Field, WellInput } from "@/components/field";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { MEMBER_STATUSES, ROLES, type Member, type Role } from "@/types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

export function EditMemberDialog({
  member,
  open,
  onOpenChange,
}: {
  member: Member | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // When switching members, remount the form so defaults refresh from the row clicked.
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      {member && (
        <div key={member.id} className="w-[560px] max-w-full">
          <ModalHeader title="Edit member" onClose={() => onOpenChange(false)} />
          <EditMemberForm member={member} onOpenChange={onOpenChange} />
        </div>
      )}
    </Modal>
  );
}

function EditMemberForm({
  member,
  onOpenChange,
}: {
  member: Member;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    // ponytail: no backend hook yet — fake delay so the spinner reads, then a
    // success toast. Wire to PATCH /api/team/members/:id when that lands.
    await sleep(600);
    toast({ title: "Member updated" });
    onOpenChange(false);
    setSaving(false);
  };

  return (
    <>
      <div className="grid gap-5 px-6 pb-6">
        <p className="text-[13.5px] text-ink-2">Update details and access for this team member.</p>
        <div className="flex gap-4">
          <Field label="Full name" className="flex-1">
            <WellInput defaultValue={member.name} />
          </Field>
          <Field label="Email" className="flex-1">
            <WellInput defaultValue={member.email} />
          </Field>
        </div>
        <Field label="Password" hint="Leave blank to keep current">
          <div className="flex h-10 items-center rounded-md bg-well px-3">
            <input type="password" defaultValue="" placeholder="Enter a new password" className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted" />
            <Eye className="size-4 shrink-0 text-ink-muted" />
          </div>
        </Field>
        <div className="flex gap-4">
          <Field label="Role · controls login access" className="flex-1">
          <Select.Root defaultValue={member.role}>
            <Select.Trigger className="flex h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 text-sm text-ink outline-none">
              <Select.Value />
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
        </Field>
        <Field label="Status" className="flex-1">
          <Select.Root defaultValue={member.status}>
            <Select.Trigger className="flex h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 text-sm text-ink outline-none">
              <Select.Value />
              <Select.Icon>
                <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                <Select.Viewport className="max-h-[280px]">
                  {MEMBER_STATUSES.map((s) => (
                    <Select.Item
                      key={s}
                      value={s}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                    >
                      <Select.ItemText>{s}</Select.ItemText>
                      <Select.ItemIndicator>
                        <Check className="size-4 text-accent-strong" />
                      </Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        </Field>
        </div>
      </div>
      <ModalFooter>
        <Button variant="secondary" className="h-9 px-4" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <span className="flex-1" />
        <Button className="h-9 gap-2 px-4" disabled={saving} onClick={save}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </ModalFooter>
    </>
  );
}
