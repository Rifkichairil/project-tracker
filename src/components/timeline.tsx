import type { Milestone } from "@/types";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

const DOT = {
  done: "bg-sage",
  current: "bg-accent-strong",
  upcoming: "bg-line",
};

export function Timeline({
  milestones,
  onSelect,
  disabled,
}: {
  milestones: Milestone[];
  onSelect: (milestoneId: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      {milestones.map((m, i) => (
        <div key={m.id} className="flex flex-1 items-center gap-3">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelect(m.id)}
            className={cn(
              "grid flex-1 justify-items-center gap-1 rounded-lg border px-2 py-2 transition",
              m.state === "current"
                ? "border-accent-strong/40 bg-accent-strong/5"
                : "border-transparent hover:border-line hover:bg-surface",
            )}
            title={m.state === "current" ? "Current stage" : "Set this stage"}
          >
            <span className={cn("relative z-10 size-3 rounded-full", DOT[m.state])} />
            <span className={cn("text-[13px]", m.state === "current" ? "font-semibold text-ink" : m.state === "upcoming" ? "text-ink-2" : "text-ink")}>
              {m.name}
            </span>
          </button>
          {i < milestones.length - 1 && <ArrowRight className="size-3.5 shrink-0 text-ink-muted" />}
        </div>
      ))}
    </div>
  );
}
