import { cn } from "@/lib/utils";

export function DataTable({
  headers,
  footerLeft,
  footerRight,
  children,
}: {
  headers: { label: React.ReactNode; className?: string }[];
  footerLeft: string;
  footerRight: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg bg-surface">
      <div className="flex items-center gap-4 border-b border-line px-5 py-3">
        {headers.map((h, i) => (
          <div key={i} className={cn("font-mono text-[11px] uppercase tracking-wide text-ink-muted", h.className)}>
            {h.label}
          </div>
        ))}
      </div>
      <div className="divide-y divide-line">{children}</div>
      <div className="flex items-center justify-between border-t border-line px-5 py-3 font-mono text-[11px]">
        <span className="text-ink-muted">{footerLeft}</span>
        <span className="text-ink-2">{footerRight}</span>
      </div>
    </div>
  );
}
