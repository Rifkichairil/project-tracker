import { HeaderSkeleton, FilterBarSkeleton, TableSkeleton } from "@/components/ui/skeleton";

/** Team route. */
export default function Loading() {
  return (
    <div className="grid gap-5">
      <HeaderSkeleton />
      <FilterBarSkeleton widths={["w-[220px]", "w-28", "w-32", "w-32"]} />
      <TableSkeleton rows={8} cols={6} />
    </div>
  );
}
