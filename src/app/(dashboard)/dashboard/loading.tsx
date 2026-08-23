import { Skeleton, HeaderSkeleton, TableSkeleton } from "@/components/ui/skeleton";

/** Time sheets route — shown while the page streams in. */
export default function Loading() {
  return (
    <div className="grid gap-5">
      <HeaderSkeleton />
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-[34px] w-56 rounded-md" />
        <span className="flex-1" />
        <Skeleton className="h-10 w-[150px] rounded-md" />
        <Skeleton className="h-10 w-[150px] rounded-md" />
        <Skeleton className="h-10 w-24 rounded-md" />
      </div>
      <div className="flex items-center justify-between gap-6 rounded-lg bg-surface p-5">
        <div className="grid w-[200px] gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex flex-1 items-end gap-3">
          {[40, 65, 30, 80, 55, 70, 45].map((h, i) => (
            <Skeleton key={i} className="w-full" style={{ height: `${h}px` }} />
          ))}
        </div>
      </div>
      <TableSkeleton rows={6} cols={5} />
    </div>
  );
}
