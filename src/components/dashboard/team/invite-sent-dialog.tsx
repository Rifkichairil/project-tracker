"use client";

import { useState } from "react";
import { Check, Loader2, Send } from "lucide-react";
import { Modal, ModalFooter } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";

export function InviteSentDialog({
  open,
  onOpenChange,
  name,
  email,
  code,
  emailSent = false,
  memberId = null,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  email: string;
  code?: string | null;
  emailSent?: boolean;
  memberId?: string | null;
}) {
  const { toast } = useToast();
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  // Reset the re-sent flag each time the dialog opens for a new invite.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) setResent(false);
  }

  async function handleResend() {
    if (!memberId) return;
    setResending(true);
    try {
      const res = await fetch("/api/team/members/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: memberId }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast({ variant: "error", title: data.error ?? "Failed to resend the invite email." });
        return;
      }
      toast({ title: "Invite email re-sent" });
      setResent(true);
    } finally {
      setResending(false);
    }
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <div className="w-[560px] max-w-full">
        <div className="grid justify-items-center gap-4 px-8 pt-8 pb-6 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-sage-soft">
            <Check className="size-[18px] text-sage" />
          </span>
          <div className="grid gap-1.5">
            <h2 className="font-heading text-2xl font-semibold text-ink">{emailSent ? "Invite sent" : "Invite created"}</h2>
            {emailSent ? (
              <p className="text-sm text-ink-2">
                An email with the setup code was sent to {email}. The code is valid for 24 hours —
                they enter it on the sign-up page to activate their account.
              </p>
            ) : (
              <p className="text-sm text-ink-2">
                Couldn&apos;t send the email to {email} — share the code below with them manually.
                It stays valid for 24 hours from the invite time.
              </p>
            )}
          </div>
          <div className="grid w-full gap-0.5 rounded-md bg-well px-4 py-3 text-left">
            <span className="text-sm text-ink">
              {name} · {email}
            </span>
            <span className="font-mono text-[11.5px] text-ink-muted">Invited</span>
            {code && (
              <>
                <span className="mt-1 font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">Invite code</span>
                <span className="select-all font-mono text-lg font-semibold tracking-[0.25em] text-accent-strong">{code}</span>
              </>
            )}
          </div>
        </div>
        <ModalFooter>
          <Button variant="secondary" className="h-9 gap-2 px-4" disabled={!memberId || resending} onClick={handleResend}>
            {resending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {resending ? "Sending…" : resent ? "Email re-sent ✓" : "Resend email"}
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
