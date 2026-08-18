import { ArrowRight, Check, CircleDot, FileCheck, X } from "lucide-react";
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
    <div className="grid content-start gap-3.5 rounded-lg bg-surface p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-ink">Approval process</h3>
        <span className="font-mono text-[11px] text-accent-strong">{status}</span>
      </div>
      <div className="flex items-center gap-2">
        {chain.map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-pill px-2.5 py-1.5 text-xs",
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
    </div>
  );
}
