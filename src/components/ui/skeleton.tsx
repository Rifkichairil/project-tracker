import { cn } from "@/lib/utils";

/** Pulsing placeholder block. Size/shape via className. */
export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div style={style} className={cn("animate-pulse rounded-md bg-well", className)} />;
}

/** Page header: title + subtitle lines, optional action chips. */
export function HeaderSkeleton() {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="grid gap-2">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24 rounded-lg" />
        <Skeleton className="h-9 w-32 rounded-lg" />
      </div>
    </div>
  );
}

/** Toolbar row of filter chips. */
export function FilterBarSkeleton({ widths = ["w-[220px]", "w-28", "w-28"] }: { widths?: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {widths.map((w, i) => (
        <Skeleton key={i} className={cn("h-9", w)} />
      ))}
    </div>
  );
}

/** Table-shaped card: header line + N rows. */
export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="grid gap-3 rounded-lg bg-surface p-4">
      <div className="flex gap-4 border-b border-line pb-2">
        {Array.from({ length: cols }, (_, i) => (
          <Skeleton key={i} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex items-center gap-4">
          {Array.from({ length: cols }, (_, c) => (
            <Skeleton key={c} className={cn("h-4 flex-1", c === 0 && "max-w-[180px]")} />
          ))}
        </div>
      ))}
    </div>
  );
}
