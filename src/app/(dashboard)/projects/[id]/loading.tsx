import { Skeleton, FilterBarSkeleton, TableSkeleton } from "@/components/ui/skeleton";

/** Project detail route — breadcrumb, title, meta strip, tab content. */
export default function Loading() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-4 w-48" />
      <div className="grid gap-2">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-6 w-20 rounded-pill" />
        </div>
        <Skeleton className="h-4 w-[420px] max-w-full" />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-lg bg-surface px-5 py-3.5">
        {["w-28", "w-36", "w-32"].map((w) => (
          <div key={w} className="grid gap-1.5">
            <Skeleton className="h-2.5 w-16" />
            <Skeleton className={`h-4 ${w}`} />
          </div>
        ))}
        <span className="flex-1" />
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="size-7 rounded-full" />
          ))}
        </div>
        <div className="grid w-[220px] gap-1.5">
          <Skeleton className="h-2 w-[120px]" />
          <Skeleton className="h-2 w-[180px]" />
        </div>
      </div>
      <FilterBarSkeleton widths={["w-24", "w-24", "w-24", "w-24"]} />
      <TableSkeleton rows={4} cols={4} />
    </div>
  );
}
