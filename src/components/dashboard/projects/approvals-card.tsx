"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, CircleDot, FileCheck, RotateCcw, ThumbsDown, X } from "lucide-react";
import type { ApprovalHistoryEntry, ApprovalRequest } from "@/types";
import { cn } from "@/lib/utils";
import { initialsOf, toneFor } from "@/lib/member-display";
import { Avatar } from "@/components/avatar";
import { StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";

const ACTION_META: Record<ApprovalHistoryEntry["action"], { label: string; cls: string; icon: typeof Check }> = {
  submitted: { label: "Submitted", cls: "bg-accent-soft text-accent-strong", icon: FileCheck },
  approved: { label: "Approved", cls: "bg-sage-soft text-sage", icon: Check },
  rejected: { label: "Rejected", cls: "bg-danger-soft text-danger", icon: ThumbsDown },
  returned: { label: "Returned", cls: "bg-well text-ink-2", icon: RotateCcw },
};

export function ApprovalsCard({
  projectId,
  status,
  chain,
  roles,
  current,
  requests,
  history = [],
}: {
  projectId?: string;
  status: string;
  chain: string[];
  roles: string[];
  current: number;
  requests: ApprovalRequest[];
  history?: ApprovalHistoryEntry[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [note, setNote] = useState("");
  const [acting, setActing] = useState<"approved" | "rejected" | null>(null);
  const fullyApproved = current >= chain.length - 1;

  async function act(action: "approved" | "rejected") {
    if (!projectId) return;
    setActing(action);
    try {
      const res = await fetch(`/api/projects/${projectId}/approvals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        toast({ variant: "error", title: data.error ?? "Failed to record the action." });
        return;
      }
      setNote("");
      toast({ title: `Request ${action}.` });
      router.refresh();
    } finally {
      setActing(null);
    }
  }
  return (
    <div className="grid content-start gap-3.5 rounded-lg bg-surface p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-ink">Approval process</h3>
        <span className="font-mono text-[11px] text-accent-strong">{status}</span>
      </div>
      <div className="flex items-stretch gap-1.5 overflow-x-auto pb-1">
        {chain.map((step, i) => (
          <div key={step} className="flex min-w-max items-stretch gap-1.5">
            <div className="grid content-start justify-items-center gap-0.5">
              <span
                className={cn(
                  "flex items-center gap-1.5 rounded-pill px-2.5 py-1.5 text-xs",
                  i < current ? "bg-sage-soft text-sage" : i === current ? "bg-accent-soft text-accent-strong" : "bg-well text-ink-2",
                )}
              >
                {i < current ? <Check className="size-3" /> : <CircleDot className="size-3" />}
                {step}
              </span>
              <span className="font-mono text-[9.5px] uppercase tracking-wide text-ink-muted">{roles[i]}</span>
            </div>
            {i < chain.length - 1 && <ArrowRight className="mb-4 size-3 self-center text-ink-muted" />}
          </div>
        ))}
      </div>
      <div className="h-px w-full bg-line" />
      {!fullyApproved && projectId && (
        <div className="grid gap-2.5 rounded-md bg-well p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[13.5px] font-medium text-ink">
              Awaiting <span className="text-accent-strong">{roles[current]}</span> — {chain[current]}
            </span>
          </div>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)…"
            className="flex h-9 w-full rounded-md bg-surface px-3 text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              disabled={acting !== null}
              onClick={() => act("rejected")}
              className="h-8 gap-1.5 border border-danger bg-surface px-3.5 text-danger hover:bg-danger-soft"
            >
              <X className="size-4" />
              {acting === "rejected" ? "Rejecting…" : "Reject"}
            </Button>
            <Button
              disabled={acting !== null}
              onClick={() => act("approved")}
              className="h-8 gap-1.5 bg-sage px-3.5 text-white hover:bg-sage/90"
            >
              <Check className="size-4" />
              {acting === "approved" ? "Approving…" : "Approve & advance"}
            </Button>
          </div>
        </div>
      )}
      {fullyApproved && (
        <div className="flex items-center gap-2 rounded-md bg-sage-soft px-3.5 py-2.5 text-[13.5px] text-sage">
          <Check className="size-4" />
          All approval steps are complete.
        </div>
      )}
      {requests.length > 0 && (
        <div className="grid gap-2.5">
        {requests.map((r) => (
          <div key={r.id} className="flex items-center gap-2.5">
            <FileCheck className={cn("size-4 shrink-0", r.state === "pending" ? "text-accent-strong" : "text-sage")} />
            <div className="grid min-w-0 flex-1">
              <span className="truncate text-[13.5px] text-ink">{r.title}</span>
              <span className="truncate font-mono text-[11px] text-ink-muted">{r.sub}</span>
            </div>
            {r.state === "pending" ? (
              <>
                <span className="font-mono text-[12.5px] text-ink-2">{r.hours}</span>
                <div className="flex items-center gap-1.5">
                  <Button className="h-8 gap-1.5 px-3">
                    <Check className="size-4" />
                    Approve
                  </Button>
                  <Button className="h-8 gap-1.5 border-danger bg-surface px-3 text-danger">
                    <X className="size-4" />
                    Reject
                  </Button>
                </div>
              </>
            ) : (
              <StatusPill status={`Approved · ${r.hours}`} tone="sage" />
            )}
          </div>
        ))}
        </div>
      )}
      {history.length > 0 && (
        <>
          <div className="h-px w-full bg-line" />
          <div className="grid gap-2.5">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">History</span>
            {history.map((h) => {
              const meta = ACTION_META[h.action];
              const Icon = meta.icon;
              return (
                <div key={h.id} className="flex items-center gap-2.5">
                  <Avatar initials={initialsOf(h.actorName)} tone={toneFor(0)} size={26} />
                  <div className="grid min-w-0 flex-1">
                    <span className="truncate text-[13.5px] text-ink">
                      {h.actorName}
                      <span className="text-ink-muted"> · {h.actorRole}</span>
                    </span>
                    <span className="truncate font-mono text-[11px] text-ink-muted">
                      {h.step} · {h.at}
                    </span>
                    {h.note && <span className="truncate text-[12.5px] text-ink-2">{h.note}</span>}
                  </div>
                  <span className={cn("flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-[10.5px] font-medium", meta.cls)}>
                    <Icon className="size-3" />
                    {meta.label}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
