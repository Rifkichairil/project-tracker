import { ArrowRight, Check, CircleDot, FileCheck } from "lucide-react";
import type { ApprovalRequest } from "@/types";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

export function ApprovalsCard({
  status,
  chain,
  current,
  requests,
}: {
  status: string;
  chain: string[];
  current: number;
  requests: ApprovalRequest[];
}) {
  return (
    <div className="grid content-start gap-4 rounded-lg bg-surface p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-medium text-ink">Approval process</h3>
        <span className="font-mono text-[11px] text-accent-strong">{status}</span>
      </div>
      <div className="flex items-center gap-2">
        {chain.map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs",
                i < current ? "bg-sage-soft text-sage" : i === current ? "bg-accent-soft text-accent-strong" : "bg-well text-ink-2",
              )}
            >
              {i < current ? <Check className="size-3" /> : <CircleDot className="size-3" />}
              {step}
            </span>
            {i < chain.length - 1 && <ArrowRight className="size-3 text-ink-muted" />}
          </div>
        ))}
      </div>
      <div className="h-px w-full bg-line" />
      <div className="grid gap-3">
        {requests.map((r) => (
          <div key={r.id} className="flex items-center gap-3">
            <FileCheck className={cn("size-4 shrink-0", r.state === "pending" ? "text-accent-strong" : "text-sage")} />
            <div className="grid min-w-0 flex-1">
              <span className="truncate text-[13.5px] text-ink">{r.title}</span>
              <span className="truncate font-mono text-[11px] text-ink-muted">{r.sub}</span>
            </div>
            <span className="font-mono text-[12.5px] text-ink-2">{r.hours}</span>
            {r.state === "pending" ? (
              <div className="flex items-center gap-1.5">
                <Button className="h-7 px-3 text-[13px]">Approve</Button>
                <Button variant="outline" className="h-7 border-line px-3 text-[13px] text-ink-2">Reject</Button>
              </div>
            ) : (
              <StatusPill status="Approved" tone="sage" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
