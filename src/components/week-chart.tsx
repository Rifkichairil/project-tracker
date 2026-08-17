import { cn } from "@/lib/utils";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function WeekChart({ hours, activeIndex = 3 }: { hours: number[]; activeIndex?: number }) {
  return (
    <div className="flex h-[112px] items-end gap-3">
      {hours.map((h, i) => (
        <div key={i} className="flex h-full w-5 flex-col items-center justify-end gap-1.5">
          {h === 0 ? (
            <div className="h-1 w-5 rounded-pill bg-line" />
          ) : (
            <div
              className={cn("w-5 rounded-t-md", i === activeIndex ? "bg-accent-strong" : "bg-accent-soft")}
              style={{ height: h * 9.5 }}
            />
          )}
          <span className={cn("font-mono text-[11px]", i === activeIndex ? "text-accent-strong" : "text-ink-muted")}>
            {DAYS[i]}
          </span>
        </div>
      ))}
    </div>
  );
}
