import type { Milestone } from "@/types";
import { cn } from "@/lib/utils";

const DOT = {
  done: "bg-sage",
  current: "bg-accent-strong",
  upcoming: "bg-line",
};

export function Timeline({ milestones }: { milestones: Milestone[] }) {
  return (
    <div className="relative">
      <div className="absolute left-0 right-0 top-[5px] h-0.5 bg-line" />
      <div className="flex justify-between">
        {milestones.map((m) => (
          <div key={m.name} className="grid justify-items-center gap-2">
            <span className={cn("relative z-10 size-3 rounded-full", DOT[m.state])} />
            <span className={cn("text-[13px]", m.state === "current" ? "font-semibold text-ink" : m.state === "upcoming" ? "text-ink-2" : "text-ink")}>
              {m.name}
            </span>
            <span className={cn("font-mono text-[11px]", m.state === "current" ? "text-accent-strong" : "text-ink-muted")}>
              {m.date}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
