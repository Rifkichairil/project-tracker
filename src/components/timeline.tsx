import type { Milestone } from "@/types";
import { cn } from "@/lib/utils";

const DOT = {
  done: "bg-sage",
  current: "bg-accent-strong",
  upcoming: "bg-line",
};

export function Timeline({ milestones }: { milestones: Milestone[] }) {
  return (
    <div className="grid gap-4">
      <div className="h-0.5 w-full bg-line" />
      <div className="flex items-start justify-between">
        {milestones.map((m) => (
          <div key={m.name} className="grid gap-1.5">
            <div className="flex items-center gap-2">
              <span className={cn("size-3 rounded-full", DOT[m.state])} />
              <span className={cn("text-[13px]", m.state === "upcoming" ? "text-ink-2" : "text-ink")}>{m.name}</span>
            </div>
            <span className={cn("pl-5 font-mono text-[11px]", m.state === "current" ? "text-accent-strong" : "text-ink-muted")}>
              {m.date}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
